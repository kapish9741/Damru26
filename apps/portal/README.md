# Damru '26 core team portal

A separate site for the fest core team: make coupon codes for the General Pass (any discount, an optional cap on how
many people can use each one) and see every pass order and whether it was paid. It shares the main site's Neon database
(`apps/web/scripts/coupon-schema.sql`); the main site's checkout accepts the codes made here.

## Setup

1. Run the schema from `apps/web`: `node --env-file=.env scripts/coupon-db.mjs schema`
2. Make the password's hash: `node scripts/hash-password.mjs` (type the password at the prompt; 12+ characters)
3. Environment variables (`.env` here, and the Vercel project's settings):
   - `DATABASE_URL`: the same as the main site's
   - `PORTAL_ADMIN_ID`: the admin ID to sign in with
   - `PORTAL_PASSWORD_HASH`: the line step 2 printed (the password itself is never stored anywhere)
   - `PORTAL_SESSION_SECRET`: any random string of 32+ characters (`openssl rand -base64 36`)
4. On Vercel: a new project from this repo with Root Directory `apps/portal`.

To change the password, make a new hash and replace `PORTAL_PASSWORD_HASH`: every signed-in browser is signed out.
Five wrong passwords from one IP lock it out for 15 minutes.

`pnpm dev` from here runs it on http://localhost:3002.
