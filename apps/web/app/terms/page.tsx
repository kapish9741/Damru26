import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { LEGAL_UPDATED, TERMS } from "@/data/legal";
import { SITE_URL } from "@/lib/fest";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The terms for buying a Damru '26 pass and attending the festival at Rishihood University.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function Terms() {
  return <LegalPage title="Terms and Conditions" updated={LEGAL_UPDATED} {...TERMS} />;
}
