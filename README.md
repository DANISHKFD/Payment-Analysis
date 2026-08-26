# NPCI Payment Analytics Dashboard

Interactive dashboard for NPCI's monthly entity/bank-wise transaction statistics
across UPI, IMPS, NETC, NFS, AePS, and CTS. React + Vite frontend, Supabase
(Postgres) for storage, deployed on Vercel.

- Public, read-only viewing — no login required.
- Adding a new month's data requires the upload password (see below).

## Local setup

```bash
npm install
cp .env.example .env   # fill in your Supabase project URL + anon key
npm run dev
```

Without a valid `.env`, the app shows a "Supabase not configured" screen instead
of the dashboard.

## Supabase setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Apply the schema: `npx supabase link --project-ref <your-ref>` then
   `npx supabase db push` (or paste `supabase/migrations/20260826000000_init.sql`
   into the SQL editor).
3. Deploy the upload function: `npx supabase functions deploy upload-month`.
4. Set the upload password as a function secret:
   `npx supabase secrets set UPLOAD_PASSWORD=<your-password>`.
5. Copy the project's URL and anon key (Project Settings → API) into `.env`
   (locally) and into your Vercel project's environment variables
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

## Deploying

Push this repo to GitHub and import it into Vercel — it's a standard Vite app
(`npm run build`, output in `dist/`). Add the two `VITE_SUPABASE_*` environment
variables in the Vercel project settings before the first deploy.

## Adding a new month

Go to `/upload`, pick the NPCI XLSX file (the month is auto-detected from its
title row, editable if wrong), enter the upload password, and submit.
Re-uploading the same month label replaces that month's data.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — typecheck + production build
- `npm run lint` — oxlint
- `npx vitest run` — unit tests (parser, entity-name normalization, analytics helpers)
