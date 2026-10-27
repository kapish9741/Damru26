import { nextJsConfig } from "@repo/eslint-config/next-js";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nextJsConfig,
  // the Fest Ride campus game is a standalone vanilla-JS build, served as-is from public/map
  { ignores: ["map/**", "public/map/**"] },
];
