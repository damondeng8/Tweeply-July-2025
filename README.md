# Tweeply July 2025

Tweeply is an X (Twitter) auto-reply tool built with Next.js, Supabase, and Stripe.

## Project Status

This project was built in **July 2025** during a hackathon.

Tweeply is **not commercialized** because X API access/pricing requirements make a commercial rollout unfeasible.

You can still run this project yourself and **connect your own X account** for personal testing and self-hosted usage.

## Tech Stack

- Next.js (App Router)
- TypeScript
- Supabase
- Stripe
- `twitter-api-v2`

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy env template and fill your values:

   ```bash
   cp .env.example .env.local
   ```

3. Configure your X app credentials (`TWITTER_CLIENT_ID` and `TWITTER_CLIENT_SECRET`) to connect your own account.

4. Run locally:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Environment Variables

Set these in `.env.local` (see `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `TWITTER_CLIENT_ID`
- `TWITTER_CLIENT_SECRET`
- `TWITTER_ACCESS_TOKEN` (optional, depending on poll mode)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `CRON_SECRET`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`

## App Flow

1. User signs in.
2. User connects X account via OAuth.
3. User creates a campaign and checks out via Stripe.
4. Webhook activates campaign state.
5. Cron endpoint polls mentions and posts replies.

## Additional Docs

- `SETUP_GUIDE.md`
- `TESTING_GUIDE.md`
- `TWITTER_APP_SETUP.md`
- `TWITTER_OAUTH_GUIDE.md`
- `QUICK_DEMO_GUIDE.md`

## Disclaimer

Use this responsibly and in compliance with X platform rules, API policies, and applicable laws.
