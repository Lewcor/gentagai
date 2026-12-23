# Launch steps (do in this order)

1. Supabase → SQL Editor → run `supabase/launch-hardening.sql`.
2. Vercel → Project → Settings → Environment Variables → add `AGENCY_CODES`
   (comma-separated staff/VIP codes). Make sure `SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY` already exist (the webhook uses them).
3. Merge `launch-hardening` into `main` (Vercel auto-deploys).
4. Test: sign out → Start free → you should be asked to sign in; sign in →
   generate → counter goes up; redeem a new staff code.

# Free AI visibility scan (branch `visibility-free-scan`)

1. Supabase → SQL Editor → run `supabase/visibility-scan.sql`.
2. Sign up at serpapi.com (free plan: 250 searches a month, 5 per scan).
3. Vercel → Environment Variables → add `SERPAPI_KEY`. Optional:
   `VISIBILITY_SEARCH_CAP` (monthly search ceiling across all users, default 250).
4. Test on the preview deployment, then merge into `main`.

Scans per month: Free 1, Pro 5, Agency 20.
