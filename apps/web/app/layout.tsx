import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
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
});

export const metadata: Metadata = {
  title: "Damru '26 | The Royal Cultural Extravaganza",
  description:
    "Experience the royal heritage, vibrant puppet theatre, music, and traditions of Rajasthan at Damru '26.",
  icons: {
    icon: "/assets/new_favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={philippine.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Yatra+One&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${philippine.variable} antialiased bg-[#140505] text-[#fcedcf] min-h-screen overflow-x-clip selection:bg-[#d4af37] selection:text-[#360202]`}
      >
        <SmoothScroll />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
