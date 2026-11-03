import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Disallow all indexing on Vercel preview or development environments
  const isPreview =
    process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";

  if (isPreview) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: "/api/",
      },
      {
        userAgent: ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"],
        allow: "/",
        disallow: "/api/",
      },
    ],
    sitemap: "https://damrufest.in/sitemap.xml",
  };
}

