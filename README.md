# PocketCode

Landing page for **PocketCode** — control your Claude Code sessions from your phone. End-to-end encrypted, real-time, self-hostable.

Built with **Next.js 14** (App Router) + TypeScript. Custom design, dark-default with system-preference detection, no UI framework.

## Features of the page

- Interactive **live demo** terminal (type a prompt, watch a simulated agent respond)
- Animated **phone mockup** with a looping Claude Code chat + approve/deny card
- Visual **architecture diagram** (CLI → relay → phone)
- Single primary CTA, social-proof stats above the fold
- FAQ accordion, SEO metadata, dark/light toggle

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
```

## Production build

```bash
npm run build
npm start
```

## Deploy to Vercel

This is a standard Next.js app — Vercel auto-detects it, no config needed.

```bash
# 1. Push to GitHub
git remote add origin https://github.com/<you>/Pocketcode.git
git push -u origin main

# 2. Either import the repo at vercel.com/new,
#    or use the CLI:
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production deploy
```

### Environment variables

None are required — the page is fully static/client-side. If you later wire up
real GitHub-star counts or analytics, add the keys in the Vercel dashboard
(Project → Settings → Environment Variables).

## Notes

> Update `GITHUB_URL` and `WEB_APP_URL` at the top of [`app/page.tsx`](app/page.tsx)
> to point at your real repo and deployed app. Hero stats are honest trust
> signals (open source / E2E / free), not fabricated numbers.

Not affiliated with Anthropic.
