import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://damrufest.in";
  const now = new Date();
  const ogImage = `${baseUrl}/opengraph-image`;

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [ogImage],
    },
    {
      url: `${baseUrl}/past-glory`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [ogImage],
    },
  ];
}

