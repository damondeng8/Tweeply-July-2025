import { NextResponse } from 'next/server';

// Demo endpoint to simulate Twitter connection
export async function GET(request: Request) {
  // For demo, simulate a successful connection with a fake access token
  const demoConnection = {
    connected: true,
    username: '@demo_user',
    connectedAt: new Date().toISOString(),
    permissions: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
    // Generate a demo access token for testing
    accessToken: 'demo_access_token_' + Date.now(),
  };
  
  // Redirect to dashboard with connection data
  return NextResponse.redirect(
    new URL(`/dashboard?twitter=connected&data=${encodeURIComponent(JSON.stringify(demoConnection))}`, request.url)
  );
}

export async function POST() {
  // In production, this would:
  // 1. Generate OAuth URL
  // 2. Store state/codeVerifier
  // 3. Redirect to Twitter
  
  // For demo, we'll simulate a successful connection
  const demoConnection = {
    connected: true,
    username: '@demo_user',
    connectedAt: new Date().toISOString(),
    permissions: ['tweet.read', 'tweet.write', 'users.read'],
  };
  
  // Store in localStorage (in production, this would be in database)
  return NextResponse.json({
    success: true,
    message: 'Twitter connected successfully (demo mode)',
    connection: demoConnection,
  });
} 