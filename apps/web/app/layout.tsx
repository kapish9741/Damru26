import { r2 } from "@/lib/r2";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import SiteLoader from "@/components/SiteLoader";
import { LOADER_SCRIPT } from "@/components/loaderGeometry";
import localFont from "next/font/local";

const philippine = localFont({
  src: [
    {
      path: "./fonts/Philippine-Light.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/Philippine-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Philippine-Bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-philippine",
  display: "swap",
  // only the events book's headings use it, so it is fetched when they render instead of preloaded with every visit
  preload: false,
});

export const metadata: Metadata = {
  title: "Damru '26 | The Royal Cultural Extravaganza",
  description:
    "Experience the royal heritage, vibrant puppet theatre, music, and traditions of Rajasthan at Damru '26.",
  icons: {
    icon: r2("/assets/new_favicon-192.png"),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={philippine.variable} data-loading="" data-loader="">
      <head>
        {/* the image host (Cloudflare R2): connect early, before the first image is asked for. crossOrigin matches the
            images drawn into canvas/WebGL; the plain <img> requests get their own connection hint too */}
        {process.env.NEXT_PUBLIC_R2_PUBLIC_URL && (
          <>
            <link rel="preconnect" href={new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_URL).origin} />
            <link rel="preconnect" href={new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_URL).origin} crossOrigin="anonymous" />
          </>
        )}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* the site's Google fonts, linked here rather than @imported from globals.css, so the browser finds them with
            the HTML instead of only after the page's own stylesheet has downloaded */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Cinzel+Decorative:wght@700;900&family=Yatra+One&family=Rozha+One&family=Rakkas&family=Bungee&family=Bungee+Shade&display=swap"
          rel="stylesheet"
        />
        {/* the loader's two critical resources: the mascot, and the Devanagari subset of Rozha One (the greeting) */}
        <link rel="preload" as="image" href={r2("/assets/loader-mascot.webp")} type="image/webp" fetchPriority="high" />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="https://fonts.gstatic.com/s/rozhaone/v17/AlZy_zVFtYP12Zncg2kRc335fh4DolH3.woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${philippine.variable} antialiased bg-[#140505] text-[#fcedcf] min-h-screen overflow-x-clip selection:bg-[#d4af37] selection:text-[#360202]`}
      >
        <SmoothScroll />
        <SiteLoader />
        {/* runs as soon as the loader's markup is parsed, before React: timeline start, greeting font gate, safety net */}
        <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
