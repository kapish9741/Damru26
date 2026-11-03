import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import SiteLoader from "@/components/SiteLoader";
import { LOADER_SCRIPT } from "@/components/loaderGeometry";
import localFont from "next/font/local";
import {
  Cinzel,
  Cinzel_Decorative,
  Yatra_One,
  Rozha_One,
  Rakkas,
  Bungee,
  Bungee_Shade,
} from "next/font/google";
import { FEST_CONFIG } from "@/lib/fest";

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

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
  preload: true,
});

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-cinzel-decorative",
  display: "swap",
  preload: false,
});

const yatraOne = Yatra_One({
  subsets: ["devanagari", "latin"],
  weight: "400",
  variable: "--font-yatra",
  display: "swap",
  preload: false,
});

const rozhaOne = Rozha_One({
  subsets: ["devanagari", "latin"],
  weight: "400",
  variable: "--font-rozha",
  display: "swap",
  preload: false,
});

const rakkas = Rakkas({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-rakkas",
  display: "swap",
  preload: false,
});

const bungee = Bungee({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bungee",
  display: "swap",
  preload: false,
});

const bungeeShade = Bungee_Shade({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bungee-shade",
  display: "swap",
  preload: false,
});

const fontVariables = `${cinzel.variable} ${cinzelDecorative.variable} ${yatraOne.variable} ${rozhaOne.variable} ${rakkas.variable} ${bungee.variable} ${bungeeShade.variable} ${philippine.variable}`;

export const metadata: Metadata = {
  metadataBase: new URL(FEST_CONFIG.canonicalUrl),
  title: {
    default: `${FEST_CONFIG.name} | ${FEST_CONFIG.tagline}`,
    template: `%s | ${FEST_CONFIG.name}`,
  },
  description: FEST_CONFIG.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${FEST_CONFIG.name} | ${FEST_CONFIG.tagline}`,
    description: FEST_CONFIG.description,
    url: FEST_CONFIG.canonicalUrl,
    siteName: FEST_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${FEST_CONFIG.name} | ${FEST_CONFIG.tagline}`,
    description: FEST_CONFIG.description,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48 32x32 16x16", type: "image/x-icon" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={fontVariables} data-loader="">
      <head>
        <noscript>
          <style>{`#damru-loader, #damru-game-intro { display: none !important; } html[data-loader] { overflow: visible !important; }`}</style>
        </noscript>
        {/* the image host (Cloudflare R2): connect early, before the first image is asked for. crossOrigin matches the
            images drawn into canvas/WebGL; the plain <img> requests get their own connection hint too */}
        {process.env.NEXT_PUBLIC_R2_PUBLIC_URL && (
          <>
            <link rel="preconnect" href={new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_URL).origin} />
            <link rel="preconnect" href={new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_URL).origin} crossOrigin="anonymous" />
          </>
        )}
      </head>
      <body
        suppressHydrationWarning
        className={`${fontVariables} antialiased bg-[#140505] text-[#fcedcf] min-h-screen overflow-x-clip selection:bg-[#d4af37] selection:text-[#360202]`}
      >
        <SmoothScroll />
        <SiteLoader />
        {/* runs as soon as the loader's markup is parsed, before React: timeline start, greeting font gate, safety net */}
        <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT }} />
        {children}
        <Analytics />
        {process.env.NEXT_PUBLIC_GA_ID &&
          (process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ||
            process.env.VERCEL_ENV === "production") && (
            <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
          )}
      </body>
    </html>
  );
}
