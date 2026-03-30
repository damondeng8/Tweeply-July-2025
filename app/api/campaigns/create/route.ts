import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  
  // Input validation
  const tweetUrl = body.tweetUrl ?? '';
  const keyword = body.keyword ?? '';
  const replyMessage = body.replyMessage ?? '';
  const rateLimit = body.rateLimit ?? 10;
  const dailyLimit = body.dailyLimit ?? 100;

  // Extract tweet ID from URL
  const tweetIdMatch = tweetUrl.match(/status\/(\d+)/);
  const tweetId = tweetIdMatch ? tweetIdMatch[1] : null;
  
  if (!tweetId) {
    return NextResponse.json({ error: 'Invalid Tweet URL' }, { status: 400 });
  }

  if (!tweetUrl || !keyword || !replyMessage) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Validate rate limits
  if (rateLimit < 1 || rateLimit > 60) {
    return NextResponse.json(
      { error: 'Rate limit must be between 1 and 60 replies per hour' },
      { status: 400 }
    );
  }

  if (dailyLimit < 1 || dailyLimit > 1000) {
    return NextResponse.json(
      { error: 'Daily limit must be between 1 and 1000 replies' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('campaigns')
    .insert({
      user_id: session.user.id,
      tweet_id: tweetId,
      keyword: keyword,
      reply_message: replyMessage,
      rate_limit: rateLimit,
      daily_limit: dailyLimit,
      is_paid: true, // Bypassing payment for POC
      is_active: true,
      replies_today: 0,
      last_reply_at: null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating campaign:', error);
    return NextResponse.json(
      { error: 'Error creating campaign' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, campaignId: data.id });
} 