import type { Metadata } from "next";
import { locales, localeTags, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { site } from "@/content/site";

/** Build a localized path: href("fr", "/events") -> "/fr/events" */
export function href(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

/** Shared metadata for a page, including hreflang alternates and social cards. */
export function pageMetadata(
  locale: Locale,
  path: string,
  title: string,
  description?: string,
  image?: string,
): Metadata {
  const dict = getDictionary(locale);
  const desc = description ?? dict.meta.description;
  const languages = Object.fromEntries(
    locales.map((l) => [localeTags[l], href(l, path)]),
  ) as Record<string, string>;
  languages["x-default"] = href("en", path);

  return {
    title,
    description: desc,
    alternates: { canonical: href(locale, path), languages },
    openGraph: {
      type: "website",
      siteName: site.name,
      title,
      description: desc,
      locale: localeTags[locale].replace("-", "_"),
      url: href(locale, path),
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

export function formatEventDate(date: string, locale: Locale): string {
  // Parse as a calendar date (noon UTC) so time zones never shift the day.
  const d = new Date(`${date}T12:00:00Z`);
  const text = new Intl.DateTimeFormat(localeTags[locale], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
  // French dates start in lowercase ("samedi 6 février"); capitalize only the first letter.
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function dateParts(date: string, locale: Locale) {
  const d = new Date(`${date}T12:00:00Z`);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(localeTags[locale], { ...o, timeZone: "UTC" }).format(d);
  return {
    day: fmt({ day: "numeric" }),
    month: fmt({ month: "long" }),
    weekday: fmt({ weekday: "long" }),
    year: fmt({ year: "numeric" }),
  };
}

export function formatTime(time: string, locale: Locale): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(Date.UTC(2000, 0, 1, h, m));
  return new Intl.DateTimeFormat(localeTags[locale], {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(d);
}

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function instagramUrl(handle: string): string {
  return `https://www.instagram.com/${handle.replace(/^@/, "")}`;
}

export function formatNumber(n: number, locale: Locale): string {
  return new Intl.NumberFormat(localeTags[locale]).format(n);
}
