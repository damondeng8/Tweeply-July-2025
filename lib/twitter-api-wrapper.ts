// Wrapper to fix twitter-api-v2 initialization issues with Next.js
let TwitterApiClass: any = null;

export function getTwitterApi() {
  if (TwitterApiClass) {
    return TwitterApiClass;
  }
  
  try {
    // Use CommonJS require to avoid ES module issues
    const twitterModule = require('twitter-api-v2');
    TwitterApiClass = twitterModule.TwitterApi;
    return TwitterApiClass;
  } catch (error) {
    console.error('Failed to load TwitterApi:', error);
    throw new Error('Twitter API module not available');
  }
} 