# Tweeply Testing Guide

This guide will help you test the Tweeply auto-reply tool step by step.

## Prerequisites

1. **Environment Variables**: Make sure your `.env.local` file has all required variables:
   ```
   # Supabase (already set)
   SUPABASE_URL=https://ypjlxxoltkccmjwnlkgf.supabase.co
   SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   NEXT_PUBLIC_SUPABASE_URL=https://ypjlxxoltkccmjwnlkgf.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

   # Twitter OAuth
   TWITTER_CLIENT_ID=your_twitter_client_id
   TWITTER_CLIENT_SECRET=your_twitter_client_secret

   # NextAuth
   NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
   NEXTAUTH_URL=http://localhost:3000

   # Email (for NextAuth - use any SMTP service)
   EMAIL_SERVER_HOST=smtp.gmail.com
   EMAIL_SERVER_PORT=587
   EMAIL_SERVER_USER=your_email@gmail.com
   EMAIL_SERVER_PASSWORD=your_app_password
   EMAIL_FROM=your_email@gmail.com

   # Security
   CRON_SECRET=generate_another_random_string
   ```

2. **Supabase Tables**: Already created ✓

3. **Twitter App**: Make sure your Twitter app has:
   - OAuth 2.0 enabled
   - Callback URL: `http://localhost:3000/api/twitter/callback`
   - Permissions: Read and Write

## Testing Steps

### 1. Start the Development Server
```bash
npm run dev
```
Visit http://localhost:3000

### 2. Test Authentication (Email)

Since we're using email authentication for simplicity:

1. Click "Sign In to Get Started"
2. Enter your email address
3. Check your email for the magic link
4. Click the link to sign in

**Alternative**: If email isn't configured, you can temporarily modify the auth to use a simpler provider or mock authentication for testing.

### 3. Test Twitter OAuth Connection

1. Once signed in, you'll see "Connect Twitter Account" button
2. Click it to authorize your Twitter account
3. You'll be redirected to Twitter, then back to your app
4. The button should change to show "✓ Twitter Connected"

### 4. Create a Test Campaign

1. Fill in the form:
   - **Tweet URL**: Use a real tweet from your account (e.g., `https://twitter.com/yourusername/status/1234567890`)
   - **Trigger Keyword**: Use something unique like "TESTGUIDE"
   - **Reply Message**: "Thanks for testing! Here's your guide: example.com/guide"
   - **Dates**: Leave empty for now

2. Click "Create Campaign"
3. You should be redirected to the dashboard

### 5. Test the Dashboard

1. Your campaign should appear with:
   - Keyword displayed
   - Status showing "Active"
   - Reply message visible
   - Pause/Resume and Delete buttons

2. Test the controls:
   - Click "Pause" - status should change
   - Click "Resume" - status should change back
   - Test delete (creates a test campaign first)

### 6. Test the Polling/Auto-Reply

Since Vercel Cron only works in production, test locally:

1. Create a test endpoint to trigger polling:

```typescript
// app/api/test-poll/route.ts
export async function GET() {
  const response = await fetch('http://localhost:3000/api/cron/poll', {
    headers: {
      'Authorization': `Bearer ${process.env.CRON_SECRET}`
    }
  });
  return response;
}
```

2. Have someone reply to your tweet with the keyword
3. Visit http://localhost:3000/api/test-poll
4. Check if the auto-reply was sent

### 7. Manual Database Testing

You can also test by directly checking Supabase:

1. Go to your Supabase dashboard
2. Check the `campaigns` table - your campaign should be there
3. After polling, check the `replies` table for sent replies

## Common Issues & Solutions

### "Cannot find module" errors
- These are TypeScript errors that don't prevent the app from running in dev mode
- The app should still work despite these errors

### Authentication not working
- Make sure email provider is configured correctly
- Check spam folder for magic links
- Verify NEXTAUTH_URL matches your current URL

### Twitter OAuth fails
- Verify callback URL in Twitter app settings
- Check Twitter Client ID and Secret are correct
- Make sure you're using OAuth 2.0, not OAuth 1.0a

### Polling doesn't work
- Check CRON_SECRET is set
- Verify the user has Twitter tokens stored in the database
- Check browser console and terminal for errors

## Testing Without Real Twitter

For initial testing without Twitter:

1. Comment out the Twitter API calls in `/api/cron/poll.ts`
2. Add mock data to test the flow
3. Focus on UI/UX and database operations

## Production Deployment

When ready for production:

1. Deploy to Vercel: `vercel deploy`
2. Set all environment variables in Vercel dashboard
3. Update Twitter callback URL to production URL
4. Vercel Cron will automatically start polling

## Quick Test Checklist

- [ ] App loads at http://localhost:3000
- [ ] Can sign in with email
- [ ] Twitter OAuth connection works
- [ ] Can create a campaign
- [ ] Campaign appears in dashboard
- [ ] Can pause/resume campaigns
- [ ] Manual polling test works
- [ ] Database shows correct data 