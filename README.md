# NPCI Payment Analytics Dashboard

Interactive dashboard for NPCI's monthly entity/bank-wise transaction statistics
across UPI, IMPS, NETC, NFS, AePS, and CTS. React + Vite frontend, Supabase
(Postgres + Edge Functions) for storage, deployed on Vercel.

- Public, read-only viewing — no login required.
- Adding a new month's data requires signing in as admin from **Settings**
  (see below) — the actual write is still gated by a server-side password,
  same as before; Settings just controls whether the Upload page is shown.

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
4. Set the upload/admin password as a function secret:
   `npx supabase secrets set UPLOAD_PASSWORD=<your-password>`.
5. Copy the project's URL and anon key (Project Settings → API) into `.env`
   (locally) and into your host's environment variables
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) — see Deploying below.

## Deploying (Vercel)

1. **Push to GitHub** (already the case if you're reading this from the repo)
   and make sure your Supabase project is set up per the section above,
   including the deployed `upload-month` function and its `UPLOAD_PASSWORD`
   secret — the frontend build doesn't need Supabase, but the app is useless
   without a live backend to point at.
2. **Import the repo into Vercel**: [vercel.com/new](https://vercel.com/new) →
   select this GitHub repo. It's a standard Vite app — Vercel auto-detects the
   framework, build command (`npm run build` / `vite build`), and output
   directory (`dist/`); no extra config needed.
3. **Add environment variables** in the Vercel project's Settings →
   Environment Variables, before the first deploy:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

   Use the same values as your local `.env`. Both are safe to expose
   client-side — the anon key can only read (writes go through the
   password-gated Edge Function, which uses the service-role key server-side
   and is never shipped to the browser).
4. **Deploy.** Every push to the connected branch redeploys automatically;
   Vercel also builds a preview URL for every pull request.
5. **Client-side routing**: this is a single-page app using
   `react-router-dom`'s `BrowserRouter`, so direct loads of routes like
   `/system/UPI` or `/trends` need to fall back to `index.html`. Vercel does
   this automatically for Vite/SPA projects it auto-detects; if you ever see
   404s on a hard refresh of a non-root route, add a `vercel.json` with a
   catch-all rewrite to `/index.html`.

Other static hosts (Netlify, Cloudflare Pages, GitHub Pages, etc.) work the
same way in principle — same build command and output directory, same two
env vars, same SPA-fallback requirement — but aren't tested against this repo.

## Adding a new month

1. Go to **Settings** (gear icon in the nav) and sign in with the admin
   password — this unlocks the Upload page for this browser tab only (it
   doesn't persist across tabs or after the tab is closed).
2. Go to **Upload**, pick the NPCI XLSX file (the month is auto-detected from
   its title row, editable if wrong), and submit.

Re-uploading the same month label replaces that month's data. Note: the
Settings sign-in is a visibility gate, not new security — the real check is
still the server-side `UPLOAD_PASSWORD` the Edge Function verifies on every
write, same as the password field the old Upload page used to have directly.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — typecheck + production build
- `npm run lint` — oxlint
- `npx vitest run` — unit tests (parser, entity-name normalization, analytics helpers)
