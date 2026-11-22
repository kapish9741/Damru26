# Damru '26 finance portal

A separate, read-only site for the college finance team: every pass sold (the same purchases view as the core team
portal) and what each cashback referrer has earned. Students (competition registrants and anyone with a college email)
and core team members who sign in to the main site's `/coupon` get a code for 20% off any pass, and earn 20% of the
pass's full price for every paid pass bought with it. Paying them out happens outside this portal. It reads the main
site's Neon database (`apps/web/scripts/coupon-schema.sql`).

## Setup

1. Run the schema from `apps/web`: `node --env-file=.env scripts/coupon-db.mjs schema`
2. Make the password's hash: `node scripts/hash-password.mjs` (type the password at the prompt; 12+ characters)
3. Environment variables (`.env` here, and the Vercel project's settings), as in `.env.example`:
   - `DATABASE_URL`: the same as the main site's
   - `FINANCE_ADMIN_ID`: the ID to sign in with
   - `FINANCE_PASSWORD_HASH`: the line step 2 printed (the password itself is never stored anywhere)
   - `FINANCE_SESSION_SECRET`: any random string of 32+ characters (`openssl rand -base64 36`)
4. On Vercel: a new project from this repo with Root Directory `apps/finance`.

To change the password, make a new hash and replace `FINANCE_PASSWORD_HASH`: every signed-in browser is signed out.
Five wrong passwords from one IP lock it out for 15 minutes.

`pnpm dev` from here runs it on http://localhost:3003.
