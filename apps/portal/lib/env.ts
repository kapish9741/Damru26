/**
 * A server environment variable without the spaces or quotes that pasting it into a dashboard (Vercel's included) can
 * leave around it, or undefined if it's empty. Use it for every secret the server reads.
 */
export const env = (name: string) => process.env[name]?.trim().replace(/^["']|["']$/g, "") || undefined;
