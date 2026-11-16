/* global process */
/* eslint-disable turbo/no-undeclared-env-vars -- a local chore script, not part of any turbo task */
// The coupon portal's database chores, run from apps/web with DATABASE_URL in .env:
//   node --env-file=.env scripts/coupon-db.mjs schema              create the tables (safe to run again)
//   node --env-file=.env scripts/coupon-db.mjs members <file>      add or update members from a list file
//   node --env-file=.env scripts/coupon-db.mjs remove <email>      remove a member and their codes
//   node --env-file=.env scripts/coupon-db.mjs list                show members and their codes
//   node --env-file=.env scripts/coupon-db.mjs passes              show passes bought with a code (free passes are only here)
//
// A list file has a "faculty:" and/or "team:" heading, each followed by one email per line (an optional name after a
// comma: "someone@rishihood.edu.in, Some One"). Keep list files out of git: they hold people's emails.

import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (run with: node --env-file=.env scripts/coupon-db.mjs ...)");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const [command, arg] = process.argv.slice(2);

if (command === "schema") {
  const statements = readFileSync(new URL("./coupon-schema.sql", import.meta.url), "utf8")
    .replace(/--.*$/gm, "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const statement of statements) await sql.query(statement);
  console.log(`Schema ready (${statements.length} statements).`);
} else if (command === "members" && arg) {
  let role = null;
  const rows = [];
  for (const raw of readFileSync(arg, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const heading = line.toLowerCase().match(/^(faculty|team)\s*:?$/);
    if (heading) {
      role = heading[1];
      continue;
    }
    const [email, name] = line.split(",").map((s) => s.trim());
    if (!role) throw new Error(`"${line}" comes before any "faculty:" or "team:" heading`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(`Not an email: "${line}"`);
    rows.push({ email: email.toLowerCase(), role, name: name || null });
  }
  for (const r of rows) {
    await sql`INSERT INTO coupon_members (email, role, name) VALUES (${r.email}, ${r.role}, ${r.name})
              ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role, name = COALESCE(EXCLUDED.name, coupon_members.name)`;
  }
  const count = (role) => rows.filter((r) => r.role === role).length;
  console.log(`Saved ${rows.length} members (${count("faculty")} faculty, ${count("team")} team).`);
} else if (command === "remove" && arg) {
  const removed = await sql`DELETE FROM coupon_members WHERE email = ${arg.toLowerCase()} RETURNING email`;
  console.log(removed.length ? `Removed ${arg} and their codes.` : `${arg} is not a member.`);
} else if (command === "list") {
  const rows = await sql`
    SELECT m.email, m.role, c.code, c.kind, c.max_uses,
           (SELECT count(*) FROM coupon_redemptions r WHERE r.code = c.code
              AND (r.status = 'paid' OR (r.status = 'reserved' AND r.created_at > now() - interval '20 minutes')))::int AS used
    FROM coupon_members m LEFT JOIN coupons c ON c.owner_email = m.email
    ORDER BY m.role, m.email, c.kind`;
  console.table(rows);
} else if (command === "passes") {
  console.table(
    await sql`SELECT order_id, code, buyer_name, buyer_email, buyer_phone, amount, paid_at
              FROM coupon_redemptions WHERE status = 'paid' ORDER BY paid_at`,
  );
} else {
  console.error("Usage: node --env-file=.env scripts/coupon-db.mjs schema | members <file> | remove <email> | list | passes");
  process.exit(1);
}
