/* global process */
/* eslint-disable turbo/no-undeclared-env-vars -- a local chore script, not part of any turbo task */
// The coupon portal's database chores, run from apps/web with DATABASE_URL in .env:
//   node --env-file=.env scripts/coupon-db.mjs schema              create the tables (safe to run again)
//   node --env-file=.env scripts/coupon-db.mjs members <file>      add or update members from a list file
//   node --env-file=.env scripts/coupon-db.mjs students <file>     add competition registrants as students (any file:
//                                                                  every email address in it is taken, e.g. a CSV export)
//   node --env-file=.env scripts/coupon-db.mjs remove <email>      remove a member and their codes
//   node --env-file=.env scripts/coupon-db.mjs list                show members and their codes
//   node --env-file=.env scripts/coupon-db.mjs passes              show passes bought with a code (free passes are only here)
//   node --env-file=.env scripts/coupon-db.mjs orders              show every pass order and whether it was paid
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
} else if (command === "students" && arg) {
  // competition registrants get a student's cashback code when they sign in to /coupon. Someone already on the faculty or
  // team list keeps that role (ON CONFLICT DO NOTHING), so loading this list never takes a team member's codes away.
  const emails = [...new Set((readFileSync(arg, "utf8").match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? []).map((e) => e.toLowerCase()))];
  // one statement for the whole list, so a long list loads in one go (or not at all)
  const added = (
    await sql`INSERT INTO coupon_members (email, role) SELECT unnest(${emails}::text[]), 'student' ON CONFLICT (email) DO NOTHING RETURNING email`
  ).length;
  console.log(`Found ${emails.length} emails: ${added} added as students, ${emails.length - added} were already members (role kept).`);
} else if (command === "remove" && arg) {
  const removed = await sql`DELETE FROM coupon_members WHERE email = ${arg.toLowerCase()} RETURNING email`;
  console.log(removed.length ? `Removed ${arg} and their codes.` : `${arg} is not a member.`);
} else if (command === "list") {
  const rows = await sql`
    SELECT m.email, m.role, c.code, c.kind, c.max_uses,
           coupon_uses(c.code) AS used
    FROM coupon_members m LEFT JOIN coupons c ON c.owner_email = m.email
    ORDER BY m.role, m.email, c.kind`;
  console.table(rows);
  console.log("Portal codes (made by the core team):");
  console.table(
    await sql`SELECT code, discount_pct, max_uses, coupon_uses(code) AS used, active, label, created_by
              FROM coupons WHERE kind = 'custom' ORDER BY created_at`,
  );
} else if (command === "passes") {
  console.table(
    await sql`SELECT order_id, code, buyer_name, buyer_email, buyer_phone, amount, paid_at
              FROM coupon_redemptions WHERE status = 'paid' ORDER BY paid_at`,
  );
} else if (command === "orders") {
  console.table(
    await sql`SELECT order_id, pass, buyer_name, buyer_email, amount, coupon, status, created_at, paid_at
              FROM pass_orders ORDER BY created_at`,
  );
} else {
  console.error(
    "Usage: node --env-file=.env scripts/coupon-db.mjs schema | members <file> | students <file> | remove <email> | list | passes | orders",
  );
  process.exit(1);
}
