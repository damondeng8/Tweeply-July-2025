import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { generatePKCEChallenge, generateOAuthUrl } from '@/lib/twitter-oauth';

export async function GET(request: Request) {
  try {
    // Check if Twitter credentials are configured
    if (!process.env.TWITTER_CLIENT_ID || !process.env.TWITTER_CLIENT_SECRET) {
      console.log('Twitter credentials not found, using demo mode');
      // For demo mode, redirect to demo connect
      return NextResponse.redirect(new URL('/api/twitter/demo-connect', request.url));
    }

    console.log('Twitter credentials found, initiating real OAuth flow');
    console.log('Client ID:', process.env.TWITTER_CLIENT_ID);
    
    // Generate PKCE challenge
    const { verifier, challenge } = generatePKCEChallenge();
    
    // Generate state
    const state = crypto.randomBytes(16).toString('base64url');
    
    // Generate OAuth URL
    const callbackUrl = `http://localhost:3000/api/twitter/callback`;
    const scope = ['tweet.read', 'tweet.write', 'users.read', 'offline.access'];
    
    console.log('Callback URL:', callbackUrl);
    console.log('Scopes:', scope.join(' '));
    
    const authUrl = generateOAuthUrl(
      process.env.TWITTER_CLIENT_ID,
      callbackUrl,
      scope,
      state,
      challenge
    );

    console.log('Generated OAuth URL:', authUrl);
    
    // Store state and codeVerifier in cookies for the callback
    const response = NextResponse.redirect(authUrl);
    
    // Set secure cookies for state and codeVerifier
    response.cookies.set('twitter_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600, // 10 minutes
      path: '/',
    });
    
    response.cookies.set('twitter_oauth_verifier', verifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600, // 10 minutes
      path: '/',
    });

    // Store a demo user ID for callback
    response.cookies.set('twitter_oauth_user', 'demo-user', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600, // 10 minutes
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Twitter auth error:', error);
    return NextResponse.json(
      { error: 'Failed to initialize Twitter authentication', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 