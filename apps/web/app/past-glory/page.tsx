import type { Metadata } from "next";
import GloryPage from "@/components/past-gallery/GloryPage";

export const metadata: Metadata = {
  title: "Past Glory",
  description:
    "Explore past editions of Damru, the annual cultural festival of Rishihood University. Relive the moments, performances, artists, and memories from 2024 and 2025.",
  alternates: {
    canonical: "/past-glory",
  },
  openGraph: {
    title: "Past Glory | Damru '26",
    description:
      "Explore past editions of Damru, the annual cultural festival of Rishihood University. Relive the moments, performances, artists, and memories from 2024 and 2025.",
    url: "https://damrufest.in/past-glory",
  },
  twitter: {
    title: "Past Glory | Damru '26",
    description:
      "Explore past editions of Damru, the annual cultural festival of Rishihood University. Relive the moments, performances, artists, and memories from 2024 and 2025.",
  },
};

export default async function PastGloryPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year } = await searchParams;
  return <GloryPage year={year === "2025" ? 2025 : 2024} />;
}
