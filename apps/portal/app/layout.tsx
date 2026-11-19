import type { Metadata } from "next";
import { Rakkas, Yatra_One } from "next/font/google";
import "./globals.css";

const rakkas = Rakkas({ weight: "400", subsets: ["latin"], variable: "--font-rakkas", display: "swap" });
const yatra = Yatra_One({ weight: "400", subsets: ["latin"], variable: "--font-yatra", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Damru '26 Core Team Portal", template: "%s · Damru '26 Portal" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${rakkas.variable} ${yatra.variable}`}>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
