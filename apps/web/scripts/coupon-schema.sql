-- The coupon portal's tables (run with: node scripts/coupon-db.mjs schema). Safe to run again.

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
