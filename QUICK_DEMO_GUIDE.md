# 🚀 Quick Demo Guide - Real Twitter Auto-Replies

## Prerequisites
Make sure you have added your Twitter API credentials to `.env.local`:
```env
TWITTER_CLIENT_ID=your_actual_client_id
TWITTER_CLIENT_SECRET=your_actual_client_secret
```

## Step-by-Step Demo

### 1. Connect Your Twitter Account
- Go to http://localhost:3000/dashboard
- Click "Connect Twitter"
- Authorize the app on Twitter
- You'll be redirected back with an access token

### 2. Create a Campaign
- In the dashboard, click "New Campaign"
- Enter:
  - **Tweet URL**: Use a real tweet from your account (e.g., `https://twitter.com/yourusername/status/1234567890`)
  - **Keyword**: `GUIDE` (or any word you want)
  - **Reply Message**: `Thanks for your interest! Here's your free guide: https://example.com/guide`
  - **Rate Limit**: 10 replies/hour
  - **Daily Limit**: 100 replies/day
- Click "Create Campaign"

### 3. Test the Auto-Reply
- Have someone (or use another account) reply to your tweet with the keyword "GUIDE"
- Go to http://localhost:3000/test-twitter
- Click "Trigger Real Twitter Polling"
- The bot will:
  - Search for replies containing "GUIDE"
  - Automatically reply to them
  - Show you the results

### 4. See the Results
You'll see a response like:
```json
{
  "success": true,
  "message": "Polling complete. Processed 1 campaigns, sent 1 replies.",
  "results": {
    "mentions": [...],
    "sentReplies": [
      {
        "to": "@user",
        "message": "Thanks for your interest! Here's your free guide: https://example.com/guide",
        "tweetId": "1234567890"
      }
    ]
  }
}
```

## What's Happening Behind the Scenes

1. **Authentication**: Uses your Twitter access token to authenticate
2. **Search**: Searches for replies to your tweet containing the keyword
3. **Filter**: Checks if we've already replied to avoid duplicates
4. **Reply**: Sends the auto-reply message
5. **Track**: Remembers who we've replied to

## Troubleshooting

### "No new mentions found"
- Make sure someone actually replied to your tweet with the keyword
- The reply must be recent (within the last few minutes)
- Check that the keyword matches exactly (case-insensitive)

### "Failed to authenticate"
- Make sure you connected Twitter first
- Check that your access token is valid
- Try reconnecting Twitter

### "Failed to send reply"
- Check Twitter API rate limits
- Make sure your reply message is under 280 characters
- Ensure your app has tweet.write permissions

## Production Notes

For production deployment:
1. Store access tokens in a database (not localStorage)
2. Use Vercel Cron to run polling every 2 minutes
3. Implement proper error handling and retries
4. Add database tracking for replied users
5. Monitor API rate limits

## Demo Tips

- Use a test tweet that doesn't have many replies
- Use a unique keyword to avoid false positives
- Test with multiple accounts to see it work repeatedly
- Check the actual Twitter thread to see the replies! 