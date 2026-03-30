import type { TwitterApi as TwitterApiType } from 'twitter-api-v2';

// Cache the TwitterApi class after first successful load
let TwitterApiClass: typeof TwitterApiType | null = null;

// Twitter client wrapper to handle initialization issues
export async function getTwitterApi(): Promise<typeof TwitterApiType> {
  if (TwitterApiClass) {
    return TwitterApiClass;
  }

  try {
    // Use dynamic import with proper module resolution
    const twitterModule = await import('twitter-api-v2');
    TwitterApiClass = twitterModule.TwitterApi;
    return TwitterApiClass;
  } catch (error) {
    console.error('Failed to load TwitterApi:', error);
    throw new Error('Twitter API module not available');
  }
}

// Helper to create OAuth client
export async function createOAuthClient(clientId: string, clientSecret: string) {
  const TwitterApi = await getTwitterApi();
  return new TwitterApi({
    clientId,
    clientSecret,
  });
}

// Helper to create user client with access token
export async function createUserClient(accessToken: string) {
  const TwitterApi = await getTwitterApi();
  return new TwitterApi(accessToken);
} 