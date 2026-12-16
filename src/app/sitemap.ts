import type { MetadataRoute } from "next";
import { locales, localeTags } from "@/i18n/config";
import { allEvents } from "@/content/events";
import { site } from "@/content/site";

const pages = [
  "/",
  "/about",
  "/events",
  "/vendors",
  "/vendors/register",
  "/sponsors",
  "/sponsors/become",
  "/gallery",
  "/testimonials",
  "/contact",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...pages, ...allEvents.map((e) => `/events/${e.slug}`)];
  const url = (locale: string, path: string) => `${site.url}/${locale}${path === "/" ? "" : path}`;

  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: url(locale, path),
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [localeTags[l], url(l, path)])),
      },
      priority: path === "/" ? 1 : path.startsWith("/events") ? 0.8 : 0.6,
    })),
  );
}
