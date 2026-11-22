/* global process */
// Makes FINANCE_PASSWORD_HASH from a password typed at the prompt (it is never passed as an argument, so it stays out of
// the shell history):  node scripts/hash-password.mjs
// Then set the printed line as FINANCE_PASSWORD_HASH in .env and in the Vercel project. Use 12+ characters.

import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";

const N = 2 ** 15, r = 8, p = 1;
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
// don't echo what is typed
rl._writeToOutput = (s) => {
  if (s.startsWith("Password")) process.stdout.write(s);
};
rl.question("Password: ", (password) => {
  rl.close();
  process.stdout.write("\n");
  if (password.length < 12) {
    console.error("Use at least 12 characters.");
    process.exit(1);
  }
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32, { N, r, p, maxmem: 256 * N * r });
  console.log(`scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${hash.toString("base64url")}`);
});
