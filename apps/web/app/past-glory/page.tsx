import type { Metadata } from "next";
import GloryPage from "@/components/past-gallery/GloryPage";

export const metadata: Metadata = {
  title: "Past Glory | Damru '26",
};

export default async function PastGloryPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year } = await searchParams;
  return <GloryPage year={year === "2025" ? 2025 : 2024} />;
}
