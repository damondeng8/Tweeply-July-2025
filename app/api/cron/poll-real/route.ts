import { NextResponse } from 'next/server';
import { getTwitterApi } from '@/lib/twitter-api-wrapper';

// Track replied users in memory (in production, use database)
const repliedUsers = new Set<string>();

export async function POST(request: Request) {
  try {
    // Get request body with campaigns and access token
    const body = await request.json();
    const { campaigns, accessToken } = body;

    if (!campaigns || !accessToken) {
      return NextResponse.json({
        error: 'Missing campaigns or access token',
        message: 'Please provide campaigns array and accessToken'
      }, { status: 400 });
    }

    // Get TwitterApi class from wrapper
    const TwitterApi = getTwitterApi();

    const results = {
      processed: 0,
      replies: 0,
      errors: [] as string[],
      campaigns: [] as any[],
      mentions: [] as any[],
      sentReplies: [] as any[]
    };

    console.log('🔄 Starting Twitter polling...');

    // Initialize Twitter client with user's access token
    const twitterClient = new TwitterApi(accessToken);

    // Get the authenticated user's info
    let userId: string;
    let username: string;
    try {
      const { data: user } = await twitterClient.v2.me();
      userId = user.id;
      username = user.username;
      console.log(`✅ Authenticated as @${username}`);
    } catch (error: any) {
      return NextResponse.json({
        error: 'Failed to authenticate with Twitter',
        details: error.message,
        hint: 'Make sure your access token is valid'
      }, { status: 401 });
    }

    // Process each campaign
    for (const campaign of campaigns) {
      if (!campaign.is_active) continue;
      
      results.processed++;
      results.campaigns.push(campaign);

      try {
        // Get mentions for this user
        console.log(`📥 Checking replies to tweet ${campaign.tweet_id} for keyword "${campaign.keyword}"...`);
        
        // Get the tweet details first to find replies
        const { data: tweet } = await twitterClient.v2.singleTweet(campaign.tweet_id, {
          'tweet.fields': ['conversation_id', 'author_id']
        });

        // Search for replies to this tweet containing the keyword
        const searchQuery = `conversation_id:${tweet.conversation_id || campaign.tweet_id} ${campaign.keyword} -from:${username}`;
        
        const { data: searchResults } = await twitterClient.v2.search(searchQuery, {
          max_results: 10,
          'tweet.fields': ['author_id', 'conversation_id', 'in_reply_to_user_id', 'created_at', 'referenced_tweets'],
          'expansions': ['author_id'],
          'user.fields': ['username']
        });

        if (!searchResults.meta.result_count || searchResults.meta.result_count === 0) {
          console.log('No new mentions found with keyword');
          continue;
        }

        const tweets = searchResults.data || [];
        const users = searchResults.includes?.users || [];

        console.log(`Found ${tweets.length} potential replies`);

        for (const mention of tweets) {
          const author = users.find((u: any) => u.id === mention.author_id);
          const mentionData = {
            id: mention.id,
            author_id: mention.author_id,
            author_username: author ? `@${author.username}` : 'Unknown',
            text: mention.text,
            created_at: mention.created_at
          };

          results.mentions.push(mentionData);

          // Check if we already replied to this user for this campaign
          const replyKey = `${campaign.id}_${mention.author_id}`;
          
          if (!repliedUsers.has(replyKey)) {
            try {
              // Send the auto-reply
              console.log(`📤 Sending reply to ${mentionData.author_username}...`);
              
              const reply = await twitterClient.v2.reply(
                campaign.reply_message,
                mention.id
              );

              results.sentReplies.push({
                to: mentionData.author_username,
                message: campaign.reply_message,
                tweetId: reply.data.id,
                timestamp: new Date().toISOString()
              });
              
              repliedUsers.add(replyKey);
              results.replies++;
              
              console.log(`✅ Reply sent successfully! Tweet ID: ${reply.data.id}`);
            } catch (error: any) {
              console.error(`❌ Failed to send reply: ${error.message}`);
              results.errors.push(`Failed to reply to ${mentionData.author_username}: ${error.message}`);
            }
          } else {
            console.log(`⏭️ Already replied to ${mentionData.author_username}`);
          }
        }
      } catch (error: any) {
        console.error(`Error processing campaign ${campaign.id}:`, error);
        results.errors.push(`Campaign ${campaign.id}: ${error.message}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Polling complete. Processed ${results.processed} campaigns, sent ${results.replies} replies.`,
      results,
      timestamp: new Date().toISOString(),
      mode: 'production',
      authenticatedUser: `@${username}`
    });

  } catch (error: any) {
    console.error('Polling error:', error);
    console.error('Error stack:', error?.stack);
    return NextResponse.json(
      { 
        error: 'Polling failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
      },
      { status: 500 }
    );
  }
} 