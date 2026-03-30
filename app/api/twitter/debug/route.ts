import { NextResponse } from 'next/server';

export async function GET() {
  const config = {
    hasClientId: !!process.env.TWITTER_CLIENT_ID,
    hasClientSecret: !!process.env.TWITTER_CLIENT_SECRET,
    clientIdLength: process.env.TWITTER_CLIENT_ID?.length || 0,
    callbackUrl: 'http://localhost:3000/api/twitter/callback',
    nodeEnv: process.env.NODE_ENV,
    nextAuthUrl: process.env.NEXTAUTH_URL || 'not set',
  };

  return NextResponse.json({
    message: 'Twitter OAuth Configuration',
    config,
    instructions: {
      step1: 'Go to https://developer.twitter.com/en/portal/projects-and-apps',
      step2: 'Select your app → User authentication settings',
      step3: 'Add this EXACT callback URL: http://localhost:3000/api/twitter/callback',
      step4: 'Make sure "Type of App" is set to "Web App, Automated App or Bot"',
      step5: 'Save changes and try connecting again',
    },
    troubleshooting: {
      ifStillNotWorking: [
        'Clear browser cookies/cache',
        'Try incognito mode',
        'Check browser console for errors',
        'Make sure the callback URL has NO trailing slash',
        'Ensure you are using http:// not https:// for localhost',
      ],
    },
  });
} 