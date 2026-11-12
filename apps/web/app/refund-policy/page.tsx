import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { LEGAL_UPDATED, REFUNDS } from "@/data/legal";
import { SITE_URL } from "@/lib/fest";

export const metadata: Metadata = {
  title: "Refunds and Cancellations",
  description: "When a Damru '26 pass can be cancelled or refunded, and how refunds are paid.",
  alternates: { canonical: `${SITE_URL}/refund-policy` },
};

export default function RefundPolicy() {
  return <LegalPage title="Refunds and Cancellations" updated={LEGAL_UPDATED} {...REFUNDS} />;
}
