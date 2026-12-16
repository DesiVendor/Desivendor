import { localeTags, pick, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { site } from "@/content/site";
import type { DesiEvent } from "@/content/types";
import { href } from "./site-helpers";

/** Renders structured data for search engines. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so content can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function organizationJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: new URL(href(locale), site.url).toString(),
    logo: new URL("/brand/logo-mark.svg", site.url).toString(),
    description: getDictionary(locale).meta.description,
    email: site.email,
    telephone: site.phone,
    foundingDate: String(site.foundedYear),
    address: {
      "@type": "PostalAddress",
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    sameAs: [site.social.instagram, site.social.facebookGroup],
  };
}

export function eventJsonLd(event: DesiEvent, locale: Locale) {
  if (!event.date) return null;
  const start = event.startTime ? `${event.date}T${event.startTime}` : event.date;
  const end = event.endTime ? `${event.endDate ?? event.date}T${event.endTime}` : event.endDate;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: pick(event.title, locale),
    description: pick(event.summary, locale),
    startDate: start,
    ...(end ? { endDate: end } : {}),
    inLanguage: localeTags[locale],
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: new URL(href(locale, `/events/${event.slug}`), site.url).toString(),
    ...(event.poster ? { image: [new URL(event.poster.src, site.url).toString()] } : {}),
    ...(event.freeEntry ? { isAccessibleForFree: true } : {}),
    ...(event.venue
      ? {
          location: {
            "@type": "Place",
            name: event.venue.name,
            address: [event.venue.address, event.venue.city].filter(Boolean).join(", "),
          },
        }
      : {}),
    organizer: { "@type": "Organization", name: site.name, url: site.url },
  };
}
