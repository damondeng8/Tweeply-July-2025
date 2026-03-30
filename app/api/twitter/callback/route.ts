import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { exchangeCodeForToken, getUserInfo } from '@/lib/twitter-oauth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (!code || !state) {
      return NextResponse.redirect(new URL('/dashboard?error=invalid_callback', request.url));
    }

    // Get stored state and codeVerifier from cookies
    const cookieStore = await cookies();
    const storedState = cookieStore.get('twitter_oauth_state')?.value;
    const codeVerifier = cookieStore.get('twitter_oauth_verifier')?.value;
    const userId = cookieStore.get('twitter_oauth_user')?.value;

    // Validate state
    if (!storedState || storedState !== state) {
      return NextResponse.redirect(new URL('/dashboard?error=invalid_state', request.url));
    }

    if (!codeVerifier) {
      return NextResponse.redirect(new URL('/dashboard?error=missing_verifier', request.url));
    }

    // Check if Twitter credentials are configured
    if (!process.env.TWITTER_CLIENT_ID || !process.env.TWITTER_CLIENT_SECRET) {
      // For demo mode, simulate success
      const response = NextResponse.redirect(new URL('/dashboard?twitter=connected', request.url));
      
      // Clear OAuth cookies
      response.cookies.delete('twitter_oauth_state');
      response.cookies.delete('twitter_oauth_verifier');
      response.cookies.delete('twitter_oauth_user');
      
      return response;
    }

    // Exchange code for tokens
    const callbackUrl = `http://localhost:3000/api/twitter/callback`;
    
    const tokenData = await exchangeCodeForToken(
      code,
      codeVerifier,
      process.env.TWITTER_CLIENT_ID,
      process.env.TWITTER_CLIENT_SECRET,
      callbackUrl
    );

    // Get user info
    const userInfo = await getUserInfo(tokenData.access_token);

    // For demo, we'll just pass the connection data in the URL
    // In production, you would store this in a database
    const connectionData = {
      connected: true,
      username: `@${userInfo.data.username}`,
      connectedAt: new Date().toISOString(),
      permissions: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
      // Include access token for testing (remove in production!)
      accessToken: tokenData.access_token,
    };

    // Create response with connection data
    const response = NextResponse.redirect(
      new URL(`/dashboard?twitter=connected&data=${encodeURIComponent(JSON.stringify(connectionData))}`, request.url)
    );

    // Clear OAuth cookies
    response.cookies.delete('twitter_oauth_state');
    response.cookies.delete('twitter_oauth_verifier');
    response.cookies.delete('twitter_oauth_user');

    return response;
  } catch (error) {
    console.error('Twitter callback error:', error);
    return NextResponse.redirect(
      new URL('/dashboard?error=twitter_auth_failed', request.url)
    );
  }
} 