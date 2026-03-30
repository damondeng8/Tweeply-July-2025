import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { generatePKCEChallenge, generateOAuthUrl } from '@/lib/twitter-oauth';

export async function GET() {
  if (!process.env.TWITTER_CLIENT_ID) {
    return NextResponse.json({ error: 'Twitter client ID not configured' });
  }

  // Generate PKCE challenge
  const { verifier, challenge } = generatePKCEChallenge();
  
  // Generate state
  const state = crypto.randomBytes(16).toString('base64url');
  
  // Generate OAuth URL
  const callbackUrl = `http://localhost:3000/api/twitter/callback`;
  const scope = ['tweet.read', 'tweet.write', 'users.read', 'offline.access'];
  
  const authUrl = generateOAuthUrl(
    process.env.TWITTER_CLIENT_ID,
    callbackUrl,
    scope,
    state,
    challenge
  );

  // Parse the URL to show components
  const url = new URL(authUrl);
  const params = Object.fromEntries(url.searchParams);

  return NextResponse.json({
    fullUrl: authUrl,
    baseUrl: url.origin + url.pathname,
    parameters: params,
    debug: {
      clientId: process.env.TWITTER_CLIENT_ID,
      callbackUrl: callbackUrl,
      expectedCallbackUrl: 'http://localhost:3000/api/twitter/callback',
      callbackUrlsMatch: callbackUrl === 'http://localhost:3000/api/twitter/callback',
      scopeString: scope.join(' '),
      challengeLength: challenge.length,
      stateLength: state.length,
    },
    instructions: [
      '1. Check that client_id matches your Twitter app',
      '2. Verify redirect_uri is EXACTLY what you have in Twitter settings',
      '3. Make sure there are no extra spaces or characters',
      '4. Try copying the fullUrl and opening it in an incognito window',
    ],
  });
} 