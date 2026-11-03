import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Damru '26 – The Royal Cultural Extravaganza",
    short_name: "Damru '26",
    description:
      "Damru '26: The Rajasthani royal cultural fest of Rishihood University, Sonipat on 28–29 Nov 2026.",
    start_url: "/",
    display: "standalone",
    background_color: "#140505",
    theme_color: "#d4af37",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

