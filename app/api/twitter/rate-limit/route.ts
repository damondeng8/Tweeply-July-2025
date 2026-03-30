import { NextResponse } from 'next/server';
import { getTwitterApi } from '@/lib/twitter-api-wrapper';

export async function POST(request: Request) {
  try {
    const { accessToken } = await request.json();
    
    if (!accessToken) {
      return NextResponse.json({ error: 'Missing access token' }, { status: 400 });
    }

    const TwitterApi = getTwitterApi();
    const client = new TwitterApi(accessToken);
    
    // Get rate limit status
    const rateLimits = await client.v1.rateLimitStatuses([
      'search/tweets',
      'statuses/mentions_timeline',
      'statuses/update'
    ]);
    
    return NextResponse.json({
      success: true,
      rateLimits: rateLimits.resources
    });
    
  } catch (error: any) {
    return NextResponse.json({
      error: 'Failed to get rate limits',
      details: error.message
    }, { status: 500 });
  }
} 