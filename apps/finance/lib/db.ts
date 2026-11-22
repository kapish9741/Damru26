import { neon } from "@neondatabase/serverless";
import { env } from "@/lib/env";

/** The Neon Postgres database (the main site's, tables in apps/web/scripts/coupon-schema.sql), server only. */
let client: ReturnType<typeof neon> | null = null;
export function sql() {
  const url = env("DATABASE_URL");
  if (!url) throw new Error("DATABASE_URL is not set");
  client ??= neon(url);
  return client;
}
