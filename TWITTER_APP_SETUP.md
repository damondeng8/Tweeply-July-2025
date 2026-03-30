# Twitter App Setup - Fix Redirect Issue

## The Problem
After authorizing the app, Twitter redirects to your feed instead of back to the callback URL.

## Solution Steps

### 1. Check Your Twitter App Settings

Go to https://developer.twitter.com/en/portal/projects-and-apps and select your app.

### 2. Configure OAuth 2.0 Settings

1. Click on your app
2. Go to "User authentication settings"
3. Click "Set up" or "Edit" 

### 3. CRITICAL Settings to Configure

**App permissions:**
- ✅ Read
- ✅ Write

**Type of App:**
- ✅ Web App, Automated App or Bot

**App info:**
- **Callback URI / Redirect URL**: 
  ```
  http://localhost:3000/api/twitter/callback
  ```
  ⚠️ **MUST BE EXACT** - no trailing slash, exact protocol (http not https for localhost)

- **Website URL**: 
  ```
  http://localhost:3000
  ```

### 4. Save Changes

Click "Save" at the bottom of the form.

### 5. Common Issues & Fixes

**Issue: Still redirecting to Twitter feed**
- Double-check the callback URL has NO trailing slash
- Make sure it's `http://` not `https://` for localhost
- Try adding multiple callback URLs if Twitter allows:
  ```
  http://localhost:3000/api/twitter/callback
  http://127.0.0.1:3000/api/twitter/callback
  ```

**Issue: "Callback URL not approved"**
- The URL in your code MUST match EXACTLY what's in Twitter settings
- Check for typos, extra spaces, or different protocols

### 6. Test the Fix

1. Clear your browser cookies (or use incognito)
2. Go to http://localhost:3000/dashboard
3. Click "Connect Twitter"
4. Authorize the app
5. You should be redirected back to your dashboard

### 7. If Still Not Working

Add debug logging to see what's happening:

1. Open browser DevTools
2. Go to Network tab
3. Click "Connect Twitter"
4. Watch for the redirect to Twitter
5. After authorizing, check if there's a redirect to your callback URL

The redirect should look like:
```
http://localhost:3000/api/twitter/callback?code=XXXXX&state=XXXXX
```

If you see an error parameter instead:
```
http://localhost:3000/api/twitter/callback?error=access_denied
```

This means the user denied access or there's a configuration issue. 