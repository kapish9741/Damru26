-- The coupon portal's and pass sales' tables (run with: node scripts/coupon-db.mjs schema). Safe to run again.

-- Who may sign in to /coupon, and as what. Filled from the faculty and team lists (scripts/coupon-db.mjs members).
CREATE TABLE IF NOT EXISTS coupon_members (
  email       text PRIMARY KEY,
  role        text NOT NULL CHECK (role IN ('faculty', 'team')),
  name        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- One row per code. Faculty and the team each get a 'half' code (50% off, 3 uses); lib/coupon/db.ts (ALLOWANCE) is the
-- rule. 'free' (100% off) is no longer given but stays allowed here for codes made before. max_uses NULL means unlimited.
CREATE TABLE IF NOT EXISTS coupons (
  code          text PRIMARY KEY,
  owner_email   text NOT NULL REFERENCES coupon_members (email) ON DELETE CASCADE,
  kind          text NOT NULL CHECK (kind IN ('free', 'half')),
  discount_pct  integer NOT NULL CHECK (discount_pct BETWEEN 1 AND 100),
  max_uses      integer CHECK (max_uses > 0),
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_email, kind)
);

-- Each time a code is used on a pass. 'reserved' while the buyer is paying, 'paid' once the pass is confirmed,
-- 'released' if the payment never completed. coupon_uses() below says which rows count against max_uses. A free pass
-- (100% off) has no Cashfree order: its row here, made 'paid' straight away, is the pass itself.
CREATE TABLE IF NOT EXISTS coupon_redemptions (
  id           bigserial PRIMARY KEY,
  code         text NOT NULL REFERENCES coupons (code) ON DELETE CASCADE,
  order_id     text NOT NULL UNIQUE,
  buyer_name   text NOT NULL,
  buyer_email  text NOT NULL,
  status       text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'paid', 'released')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  paid_at      timestamptz
);
CREATE INDEX IF NOT EXISTS coupon_redemptions_code ON coupon_redemptions (code);

-- Two kinds of code share this table, told apart by kind: referral codes ('half', and the old 'free'), each owned by
-- a faculty or team member and shown to them on /coupon; and custom codes ('custom'), made by the core team in the
-- portal (apps/portal) and owned by no one. pass_orders.coupon_type below records which kind an order used.
-- Custom codes: any discount, an optional cap on uses, no owner (so
-- owner_email is NULL, and UNIQUE (owner_email, kind) never clashes between them). Unlike faculty and team codes, a
-- custom code's own row is its rule, and it can be switched off (active = false).
ALTER TABLE coupons ALTER COLUMN owner_email DROP NOT NULL;
ALTER TABLE coupons DROP CONSTRAINT IF EXISTS coupons_kind_check;
ALTER TABLE coupons ADD CONSTRAINT coupons_kind_check CHECK (kind IN ('free', 'half', 'custom', 'student'));
ALTER TABLE coupons DROP CONSTRAINT IF EXISTS coupons_owner_check;
ALTER TABLE coupons ADD CONSTRAINT coupons_owner_check CHECK ((kind = 'custom') = (owner_email IS NULL));
-- who made a custom code, and what it is for ("Instagram giveaway")
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS created_by text;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS label text;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE coupon_redemptions ADD COLUMN IF NOT EXISTS buyer_phone text;
-- what the buyer was charged, in rupees (0 for a free pass)
ALTER TABLE coupon_redemptions ADD COLUMN IF NOT EXISTS amount integer;

-- The one rule for how many uses a code has taken: paid uses, and reserved ones younger than 30 minutes (Cashfree closes
-- an unpaid order after 16; the extra time covers a bank or UPI payment still settling). Everything that counts uses
-- (the dashboard, the checkout, the reservation lock, the list script) calls this.
CREATE OR REPLACE FUNCTION coupon_uses(coupon_code text) RETURNS integer LANGUAGE sql STABLE AS $$
  SELECT count(*)::int FROM coupon_redemptions
  WHERE code = coupon_code AND (status = 'paid' OR (status = 'reserved' AND created_at > now() - interval '30 minutes'))
$$;

-- Wrong codes tried at checkout, by IP, so guessing codes by script is cut off (old rows are cleared as new ones come).
CREATE TABLE IF NOT EXISTS coupon_failed_attempts (
  ip          text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS coupon_failed_attempts_ip ON coupon_failed_attempts (ip, created_at);

-- Wrong passwords tried on the core team portal (apps/portal), by IP, so the password can't be guessed by script.
CREATE TABLE IF NOT EXISTS portal_login_attempts (
  ip          text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS portal_login_attempts_ip ON portal_login_attempts (ip, created_at);

-- Every pass order: recorded as 'pending' when its Cashfree order is made (a free pass straight away as
-- 'paid'), then 'paid' or 'failed' once Cashfree confirms it (the webhook and the status page, lib/pass-orders.ts).
-- A paid row is never changed back. An order still 'pending' long after Cashfree closed it was never paid: the buyer
-- left without coming back, and the portal shows it as not paid.
CREATE TABLE IF NOT EXISTS pass_orders (
  order_id     text PRIMARY KEY,
  -- the pass's id in lib/pass.ts: 'general' (both days), 'day1' or 'day2'. The day passes came later, so every older
  -- row (and the backfill below) is 'general'. Its order ID's prefix says the same (damru_gp_, damru_d1_, damru_d2_).
  pass         text NOT NULL DEFAULT 'general',
  buyer_name   text NOT NULL,
  buyer_email  text NOT NULL,
  buyer_phone  text,
  -- what the buyer was charged, in rupees (0 for a free pass)
  amount       integer NOT NULL,
  coupon       text,
  status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  paid_at      timestamptz,
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pass_orders_created ON pass_orders (created_at DESC);
-- which kind of code the order used: 'referral' (a faculty or team member's code), 'portal' (a core team custom code),
-- or NULL (no code). Set with coupon_type() below when the row is written (lib/pass-orders.ts).
ALTER TABLE pass_orders ADD COLUMN IF NOT EXISTS coupon_type text CHECK (coupon_type IN ('referral', 'portal'));

-- The one rule for which kind of code a code is (NULL for no code, or one not in coupons)
CREATE OR REPLACE FUNCTION coupon_type(coupon_code text) RETURNS text LANGUAGE sql STABLE AS $$
  SELECT CASE WHEN kind = 'custom' THEN 'portal' ELSE 'referral' END FROM coupons WHERE code = coupon_code
$$;

-- Coupon orders made before pass_orders existed, or whose record failed to write (full-price ones from before are only
-- in the Cashfree dashboard); the pass comes from the order ID's prefix (lib/pass.ts). A
-- redemption from before coupon_redemptions.amount existed has none, so it gets its code's price (800, the General
-- Pass price, less the discount).
INSERT INTO pass_orders (order_id, pass, buyer_name, buyer_email, buyer_phone, amount, coupon, coupon_type, status, created_at, paid_at)
SELECT r.order_id,
       CASE left(r.order_id, 9) WHEN 'damru_d1_' THEN 'day1' WHEN 'damru_d2_' THEN 'day2' ELSE 'general' END,
       r.buyer_name, r.buyer_email, r.buyer_phone, coalesce(r.amount, round(800 * (100 - c.discount_pct) / 100.0)::int),
       r.code, coupon_type(r.code),
       CASE r.status WHEN 'paid' THEN 'paid' WHEN 'released' THEN 'failed' ELSE 'pending' END, r.created_at, r.paid_at
FROM coupon_redemptions r JOIN coupons c ON c.code = r.code
ON CONFLICT (order_id) DO NOTHING;
UPDATE pass_orders SET coupon_type = coupon_type(coupon) WHERE coupon IS NOT NULL AND coupon_type IS NULL;

-- Cashback referral codes ('student' kind: 20% off, unlimited uses, the owner earns 20% of each pass's full price) go
-- to students (role 'student': competition registrants, loaded with scripts/coupon-db.mjs students, and anyone who
-- signs in to /coupon with a college email) and to the core team as their second code. Faculty keep their 'half' code.
ALTER TABLE coupon_members DROP CONSTRAINT IF EXISTS coupon_members_role_check;
ALTER TABLE coupon_members ADD CONSTRAINT coupon_members_role_check CHECK (role IN ('faculty', 'team', 'student'));
-- which pass a use was for (lib/pass.ts ids; NULL for uses made before this column), and what its code's owner earns
-- for it, in rupees: a 'student' code's owner earns 20% of the pass's full price per paid use (NULL for other codes). The
-- finance portal (apps/finance) adds up the earnings; paying them out happens outside the site.
ALTER TABLE coupon_redemptions ADD COLUMN IF NOT EXISTS pass text;
ALTER TABLE coupon_redemptions ADD COLUMN IF NOT EXISTS reward integer;

-- When the pass email went to the buyer (lib/pass-email.ts). It is sent once, when an order first becomes paid, so
-- orders paid before emails existed have none and are never emailed; NULL on a paid order made since means sending failed.
ALTER TABLE pass_orders ADD COLUMN IF NOT EXISTS emailed_at timestamptz;
