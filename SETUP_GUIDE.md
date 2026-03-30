# Tweeply Setup Guide

## Quick Start (Demo Mode)

The app works out of the box in demo mode:

1. **Start the app**
   ```bash
   npm run dev
   ```

2. **Access the dashboard**
   - Go to http://localhost:3000
   - Click "Get Started" → "Skip sign in"
   - Or go directly to http://localhost:3000/dashboard

3. **Test Twitter connection (simulated)**
   - Click "Connect Twitter"
   - See the simulated OAuth flow
   - Create campaigns (stored locally)

## Production Setup

To enable real Twitter integration, follow these steps:

### 1. Create Twitter Developer App

1. Go to [developer.twitter.com](https://developer.twitter.com)
2. Sign up for a developer account
3. Create a new app
4. Enable **OAuth 2.0**
5. Set these configurations:
   - **Type of App**: Web App
   - **Callback URL**: `http://localhost:3000/api/twitter/callback` (for development)
   - **Website URL**: Your domain
   - **Scopes**: 
     - `tweet.read`
     - `tweet.write`
     - `users.read`
     - `offline.access`

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Twitter API (Required for production)
TWITTER_CLIENT_ID=your_client_id_here
TWITTER_CLIENT_SECRET=your_client_secret_here

# NextAuth (Required)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-secret-key

# Optional: Supabase (for database storage)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Optional: Cron Secret (for scheduled polling)
CRON_SECRET=your-cron-secret
```

### 3. Generate NextAuth Secret

Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

### 4. Database Setup (Production Only)

If using Supabase:

1. Create these tables:

```sql
-- Users table (if not using NextAuth adapter)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  twitter_access_token TEXT,
  twitter_refresh_token TEXT,
  twitter_user_id TEXT,
  twitter_username TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Campaigns table
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  tweet_id TEXT NOT NULL,
  keyword TEXT NOT NULL,
  reply_message TEXT NOT NULL,
  rate_limit INTEGER DEFAULT 10,
  daily_limit INTEGER DEFAULT 100,
  replies_today INTEGER DEFAULT 0,
  last_reply_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  is_paid BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Replies tracking
CREATE TABLE replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id),
  twitter_user_id TEXT NOT NULL,
  replied_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(campaign_id, twitter_user_id)
);
```

### 5. Test Your Setup

1. **Restart the dev server**
   ```bash
   npm run dev
   ```

2. **Check for production mode**
   - The dashboard should show "Production Mode"
   - Click "Connect Twitter" to test real OAuth

3. **Verify connection**
   - You'll be redirected to Twitter
   - Authorize the app
   - Return to dashboard with connection confirmed

## Deployment to Production

### Vercel Deployment

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Import your GitHub repo on [vercel.com](https://vercel.com)
   - Add environment variables
   - Deploy

3. **Update Twitter callback URL**
   - Go to Twitter developer portal
   - Change callback URL to: `https://yourdomain.com/api/twitter/callback`

4. **Set up Cron Jobs**
   - In `vercel.json`:
   ```json
   {
     "crons": [{
       "path": "/api/cron/poll",
       "schedule": "*/2 * * * *"
     }]
   }
   ```

### Security Checklist

- [ ] Strong `NEXTAUTH_SECRET`
- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Database with Row Level Security
- [ ] Rate limiting configured
- [ ] Error logging set up

## Troubleshooting

### "Twitter API credentials not configured"
- Make sure `.env.local` exists with `TWITTER_CLIENT_ID` and `TWITTER_CLIENT_SECRET`
- Restart the development server after adding environment variables

### "Invalid callback" error
- Check that callback URL in Twitter app matches exactly
- Ensure `NEXTAUTH_URL` is set correctly

### Connection not persisting
- In demo mode, connections are stored in localStorage
- For production, implement database storage

### Rate limit errors
- Twitter has API rate limits
- Implement exponential backoff
- Use refresh tokens properly

## Features by Mode

| Feature | Demo Mode | Production Mode |
|---------|-----------|-----------------|
| Twitter OAuth | Simulated | Real |
| Campaign Creation | ✓ | ✓ |
| Data Storage | localStorage | Database |
| Auto-replies | Simulated | Real |
| Rate Limiting | UI only | Enforced |
| Multiple Users | No | Yes |

## Next Steps

1. **For Testing**: Use demo mode to understand the flow
2. **For Development**: Set up Twitter API credentials
3. **For Production**: Deploy with database and cron jobs

Need help? Check the [Twitter OAuth Guide](./TWITTER_OAUTH_GUIDE.md) for detailed OAuth implementation. 