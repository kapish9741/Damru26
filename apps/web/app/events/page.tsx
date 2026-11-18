import type { Metadata } from "next";
import EventsExplorer from "@/components/events/EventsExplorer";
import { SITE_URL } from "@/lib/fest";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Every event at Damru '26: music, dance, theatre, fashion, MUN, tech and business, and esports. Search and filter, then register.",
  alternates: { canonical: `${SITE_URL}/events` },
};

export default function EventsPage() {
  return <EventsExplorer />;
}
