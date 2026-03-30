import { NextResponse } from 'next/server';

// Track replied users in memory (in production, use database)
const repliedUsers = new Set<string>();

// Helper function to get TwitterApi
function getTwitterApi() {
  const { TwitterApi } = require('twitter-api-v2');
  return TwitterApi;
}

export async function GET(request: Request) {
  try {
    // Check authorization
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.CRON_SECRET || 'demo-secret';
    
    if (authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const results = {
      processed: 0,
      replies: 0,
      errors: [] as string[],
      campaigns: [] as any[],
      mentions: [] as any[],
      sentReplies: [] as any[]
    };

    console.log('🔄 Starting Twitter polling...');

    // Get campaigns from localStorage (in production, use database)
    // For demo, we'll use the campaigns created in the dashboard
    const campaignsData = [
      {
        id: 'campaign_1',
        tweet_id: '1234567890', // You'll need to update this with a real tweet ID
        keyword: 'GUIDE',
        reply_message: 'Thanks for your interest! Here\'s your free guide: https://example.com/guide',
        is_active: true
      }
    ];

    // Get Twitter connection from localStorage (in production, use database)
    // For now, you'll need to manually set the access token
    const twitterConnection = {
      accessToken: process.env.TWITTER_ACCESS_TOKEN || '', // Add this to your .env.local
    };

    if (!twitterConnection.accessToken) {
      return NextResponse.json({
        error: 'No Twitter access token found',
        message: 'Please add TWITTER_ACCESS_TOKEN to your .env.local file',
        instructions: 'Get this token from the dashboard after connecting Twitter'
      }, { status: 400 });
    }

    // Get TwitterApi class
    const TwitterApi = getTwitterApi();
    
    // Initialize Twitter client with user's access token
    const twitterClient = new TwitterApi(twitterConnection.accessToken);

    // Get the authenticated user's info
    let userId: string;
    try {
      const { data: user } = await twitterClient.v2.me();
      userId = user.id;
      console.log(`✅ Authenticated as @${user.username}`);
    } catch (error: any) {
      return NextResponse.json({
        error: 'Failed to authenticate with Twitter',
        details: error.message,
        hint: 'Make sure your access token is valid'
      }, { status: 401 });
    }

    // Process each campaign
    for (const campaign of campaignsData) {
      if (!campaign.is_active) continue;
      
      results.processed++;
      results.campaigns.push(campaign);

      try {
        // Get mentions for this user
        console.log(`📥 Checking mentions for campaign ${campaign.id}...`);
        
        // Get the tweet details first to find replies
        const { data: tweet } = await twitterClient.v2.singleTweet(campaign.tweet_id, {
          'tweet.fields': ['conversation_id']
        });

        // Search for replies to this tweet
        const searchQuery = `conversation_id:${tweet.conversation_id || campaign.tweet_id} ${campaign.keyword}`;
        const { data: searchResults } = await twitterClient.v2.search(searchQuery, {
          max_results: 10,
          'tweet.fields': ['author_id', 'conversation_id', 'in_reply_to_user_id', 'created_at'],
          'expansions': ['author_id'],
          'user.fields': ['username']
        });

        if (!searchResults.meta.result_count) {
          console.log('No new mentions found');
          continue;
        }

        const tweets = searchResults.data || [];
        const users = searchResults.includes?.users || [];

        for (const mention of tweets) {
          // Skip if it's not a reply to the campaign tweet
          if (mention.conversation_id !== (tweet.conversation_id || campaign.tweet_id)) {
            continue;
          }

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
              
              console.log(`✅ Reply sent successfully!`);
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
      authenticatedUser: userId
    });

  } catch (error) {
    console.error('Polling error:', error);
    return NextResponse.json(
      { error: 'Polling failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 