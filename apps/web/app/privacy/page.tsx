import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { LEGAL_UPDATED, PRIVACY } from "@/data/legal";
import { SITE_URL } from "@/lib/fest";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal information the Damru '26 website collects, including through Google sign-in, and how it is used.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function Privacy() {
  return <LegalPage title="Privacy Policy" updated={LEGAL_UPDATED} {...PRIVACY} />;
}
