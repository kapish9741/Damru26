import type { Metadata } from "next";
import ContactPage from "@/components/contact/ContactPage";
import { SITE_URL } from "@/lib/fest";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the Damru '26 team: emails, phone numbers and working hours, and how to find Rishihood University in Sonipat.",
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function Contact() {
  return <ContactPage />;
}
