# AI Regulatory Tracker

A live dashboard cataloging global AI governance frameworks, regulations, and compliance standards. Built for legal and compliance teams.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are required for local development.

Copy `.env.local.example` to `.env.local` and fill in Vercel KV variables if you want server-side feed caching across deployments.

## Updating the frameworks dataset

All framework data lives in `data/frameworks.json`. Each entry follows this shape:

```json
{
  "id": "unique-kebab-case-id",
  "name": "Framework display name",
  "jurisdiction": "Human-readable jurisdiction string",
  "region": "US Federal | US State | EU | UK | Asia-Pacific | Americas | Global",
  "category": "Comprehensive AI Law | ...",
  "status": "Enacted | Pending | Proposed | Voluntary | Revoked",
  "effectiveDate": "YYYY-MM-DD or null",
  "complianceDeadline": "YYYY-MM-DD or null",
  "appliesTo": "Who this applies to",
  "keyRequirements": "Bullet-style requirements summary",
  "penalties": "Penalty description",
  "summary": "2-4 sentence narrative summary",
  "sourceUrl": "https://...",
  "lastUpdated": "YYYY-MM-DD",
  "tags": ["tag1", "tag2"]
}
```

After editing the file, restart the dev server. No rebuild required.

## Adding new RSS sources

Edit `lib/rssParser.ts` and add an entry to the `FEEDS` array:

```typescript
{
  url: 'https://example.gov/rss.xml',
  source: 'Display Name',
  jurisdiction: 'US Federal',
  filter: (title, content) => /AI|algorithm/i.test(title + content), // optional
}
```

The feed is polled server-side with a 6-hour revalidation window via Next.js `revalidate`.

## Deploying to Vercel

```bash
vercel deploy
```

Or connect the repository to Vercel via the dashboard and push to `main`. Zero-config — no environment variables required.

For production, set the Vercel KV variables from `.env.local.example` in your Vercel project settings to enable persistent feed caching.
