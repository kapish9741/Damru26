import { EVENTS } from "@/lib/events";
import {
  FEST_CONFIG,
  FEST_DATES,
  FEST_ORGANIZER,
  FEST_VENUE,
  SITE_URL,
} from "@/lib/fest";

/**
 * Server Component rendering Schema.org structured data (JSON-LD)
 * with an @graph containing the WebSite, Organization, main Event (the fest),
 * and all 17 competitive subEvents.
 */
export default function JsonLd() {
  const place = {
    "@type": "Place",
    name: FEST_VENUE.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: FEST_VENUE.streetAddress,
      addressLocality: FEST_VENUE.addressLocality,
      addressRegion: FEST_VENUE.addressRegion,
      postalCode: FEST_VENUE.postalCode,
      addressCountry: FEST_VENUE.addressCountry,
    },
  };

  const organizer = {
    "@type": "Organization",
    name: FEST_ORGANIZER.name,
    url: FEST_ORGANIZER.url,
  };

  const subEvents = EVENTS.map((event) => {
    const eventUrl = event.register || SITE_URL;
    const description = event.prizePool
      ? `${event.blurb} Prize pool: ${event.prizePool}.`
      : event.blurb;

    const eventImage = event.image
      ? event.image.startsWith("http")
        ? event.image
        : `${SITE_URL}${event.image.startsWith("/") ? "" : "/"}${event.image}`
      : `${SITE_URL}/opengraph-image`;

    return {
      "@type": "Event",
      "@id": `${SITE_URL}/#event-${event.id}`,
      name: event.title,
      description,
      url: eventUrl,
      startDate: FEST_DATES.startDate,
      endDate: FEST_DATES.endDate,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: place,
      image: [eventImage],
      organizer,
      superEvent: {
        "@id": `${SITE_URL}/#event`,
      },
      offers: {
        "@type": "Offer",
        url: eventUrl,
        priceCurrency: "INR",
        price: "0",
        availability: "https://schema.org/InStock",
      },
    };
  });

  const mainEvent = {
    "@type": "Event",
    "@id": `${SITE_URL}/#event`,
    name: FEST_CONFIG.name,
    description: FEST_CONFIG.description,
    startDate: FEST_DATES.startDate,
    endDate: FEST_DATES.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: place,
    image: [
      `${SITE_URL}/opengraph-image`,
      `${SITE_URL}/assets/Group%201.svg`,
    ],
    organizer,
    url: SITE_URL,
    subEvent: subEvents,
  };

  const organization = {
    "@type": "Organization",
    "@id": "#org",
    name: FEST_CONFIG.name,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    sameAs: [FEST_CONFIG.instagramUrl],
  };

  const website = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: FEST_CONFIG.name,
    url: SITE_URL,
  };

  const schema = {
    "@context": "https://schema.org",
    "@graph": [website, organization, mainEvent],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}

