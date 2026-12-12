# Manny

Manny: a personal expense tracker for iPhone, installed from Safari as a home-screen app.
Data lives in Supabase (email + password sign-in, each person sees only their own data).
Bank SMS are added in the background by an iOS Shortcuts automation that calls the `add_sms` function.

- `index.html`: the whole app
- `config.js`: Supabase project URL and publishable key (public by design)
- `supabase.sql`: run once in the Supabase SQL Editor
- `sw.js`, `manifest.webmanifest`, `icons/`: home-screen app files
- `dash.html`: phone dashboard with 3D charts (personal + company summary) and an Agents chat tab, same sign-in
- `api/agent.js`: agent chat via the Claude API (needs Vercel env `ANTHROPIC_API_KEY`); agent instructions live in the owner-only `agents` table
- `vendor/three/`: three.js 0.171 (MIT)
- `vendor/supabase.js`: supabase-js 2.120 (UMD)

Deploy: import this repository in Vercel (no build step, output is the repo root).
