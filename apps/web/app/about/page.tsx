import type { Metadata } from "next";
import AboutPage from "@/components/about/AboutPage";
import { SITE_URL } from "@/lib/fest";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "What Damru is, and the people behind Damru '26: the tech team and the rest of the team that builds Rishihood University's cultural extravaganza.",
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function About() {
  return <AboutPage />;
}
