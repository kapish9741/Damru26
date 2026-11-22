# Damru '26 finance portal

A separate, read-only site for the college finance team: every pass sold (the same purchases view as the core team
portal) and what each student referrer has earned. Students who sign in to the main site's `/coupon` with any Google
account (not on the faculty or team list) get a code for 20% off any pass, and earn 20% of the pass's full price for
every paid pass bought with it. Paying them out happens outside this portal. It reads the main site's Neon database
(`apps/web/scripts/coupon-schema.sql`).

## Setup

1. Run the schema from `apps/web`: `node --env-file=.env scripts/coupon-db.mjs schema`
2. In Google Cloud Console, add this portal's callback to the main site's OAuth client's redirect URIs:
   `https://<finance portal domain>/api/auth/callback` and `http://localhost:3003/api/auth/callback`
3. Environment variables (`.env` here, and the Vercel project's settings), as in `.env.example`:
   - `DATABASE_URL`: the same as the main site's
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: the same as the main site's
   - `FINANCE_EMAILS`: the Google accounts allowed in, comma-separated
   - `FINANCE_SESSION_SECRET`: any random string of 32+ characters (`openssl rand -base64 36`)
4. On Vercel: a new project from this repo with Root Directory `apps/finance`.

Taking an email off `FINANCE_EMAILS` shuts that person out on their next page load.

`pnpm dev` from here runs it on http://localhost:3003.
