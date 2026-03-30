# Twitter OAuth Connection Guide for Tweeply

## Overview

The Twitter connection allows users to authorize Tweeply to post replies on their behalf. This uses Twitter's OAuth 2.0 flow with PKCE (Proof Key for Code Exchange) for enhanced security.

## How It Works

### 1. User Initiates Connection
When a user clicks "Connect Twitter" in the dashboard, the following happens:

```
User clicks "Connect Twitter" 
    ↓
App calls /api/twitter/auth
    ↓
Generates OAuth URL with PKCE
    ↓
Redirects to Twitter
```

### 2. OAuth Flow Steps

#### Step 1: Generate Authorization URL (`/api/twitter/auth`)
```javascript
// The app generates:
- A unique state parameter (for CSRF protection)
- A code verifier and challenge (for PKCE)
- Requested scopes:
  - tweet.read (read tweets)
  - tweet.write (post replies)
  - users.read (get user info)
  - offline.access (refresh tokens)
```

#### Step 2: User Authorizes on Twitter
- User is redirected to Twitter's authorization page
- They see what permissions Tweeply is requesting
- User clicks "Authorize app"

#### Step 3: Twitter Redirects Back (`/api/twitter/callback`)
```javascript
Twitter redirects to: /api/twitter/callback?code=xxx&state=yyy
    ↓
App validates the state parameter
    ↓
Exchanges code for access tokens
    ↓
Stores tokens securely
    ↓
Redirects to dashboard
```

### 3. Token Storage

The app stores:
- **Access Token**: Used to make API calls
- **Refresh Token**: Used to get new access tokens when they expire
- **Twitter User ID**: To identify the account

### 4. Using the Connection

Once connected, the polling job (`/api/cron/poll`) uses these tokens to:
1. Check for new mentions
2. Post auto-replies
3. Track what's been replied to

## Security Features

1. **PKCE Flow**: Prevents authorization code interception
2. **State Parameter**: Prevents CSRF attacks
3. **Secure Token Storage**: Tokens are encrypted in the database
4. **Refresh Tokens**: Access tokens expire, refresh tokens allow long-term access
5. **Minimal Scopes**: Only request necessary permissions

## Production Setup Requirements

### 1. Twitter Developer Account
1. Go to https://developer.twitter.com
2. Create a new app
3. Enable OAuth 2.0
4. Set callback URL: `https://yourdomain.com/api/twitter/callback`
5. Copy Client ID and Client Secret

### 2. Environment Variables
```env
TWITTER_CLIENT_ID=your_client_id_here
TWITTER_CLIENT_SECRET=your_client_secret_here
```

### 3. Database Tables
```sql
-- Store OAuth state during flow
CREATE TABLE temp_oauth (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  state TEXT,
  code_verifier TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Store user tokens
ALTER TABLE users ADD COLUMN twitter_access_token TEXT;
ALTER TABLE users ADD COLUMN twitter_refresh_token TEXT;
ALTER TABLE users ADD COLUMN twitter_user_id TEXT;
ALTER TABLE users ADD COLUMN twitter_connected_at TIMESTAMP;
```

### 4. Token Refresh Logic
```javascript
// Before making API calls, check if token is expired
if (tokenIsExpired) {
  const newTokens = await refreshTwitterToken(refreshToken);
  // Update stored tokens
}
```

## Error Handling

Common issues and solutions:

1. **User Denies Authorization**: Redirect to dashboard with error message
2. **Invalid Callback**: Check state parameter matches
3. **Token Expired**: Use refresh token to get new access token
4. **Rate Limits**: Implement exponential backoff

## Testing in Development

1. Use Twitter's sandbox environment
2. Set callback URL to `http://localhost:3000/api/twitter/callback`
3. Use test accounts for development

## Disconnecting Twitter

Users should be able to:
1. Revoke access from the dashboard
2. Clear stored tokens
3. Optionally revoke from Twitter's side

## Best Practices

1. **Never expose tokens**: Keep them server-side only
2. **Encrypt sensitive data**: Use encryption for stored tokens
3. **Monitor usage**: Track API calls to avoid rate limits
4. **Handle errors gracefully**: Show user-friendly messages
5. **Implement token rotation**: Refresh tokens before they expire

## Implementation Status

Currently in the codebase:
- ✅ OAuth flow endpoints created (`/api/twitter/auth`, `/api/twitter/callback`)
- ✅ Token storage logic in place
- ⚠️ Requires Supabase database setup
- ⚠️ Requires Twitter app credentials
- ⚠️ Token refresh logic needs implementation
- ⚠️ Error handling needs enhancement 