import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { accessToken, message } = body;

    if (!accessToken || !message) {
      return NextResponse.json(
        { error: 'Missing accessToken or message' },
        { status: 400 }
      );
    }

    // Dynamic import to avoid initialization issues - use require instead
    const TwitterApi = require('twitter-api-v2').TwitterApi;

    // Create Twitter client with user's access token
    const client = new TwitterApi(accessToken);

    // Send tweet
    const tweet = await client.v2.tweet(message);

    return NextResponse.json({
      success: true,
      tweetId: tweet.data.id,
      text: tweet.data.text,
    });

  } catch (error: any) {
    console.error('Tweet error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to send tweet', 
        details: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
} 