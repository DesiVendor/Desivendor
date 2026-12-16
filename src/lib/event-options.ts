import { pick, type Locale } from "@/i18n/config";
import { getOpenEvents } from "@/content/events";
import { formatEventDate } from "./site-helpers";

/** Upcoming events as options for the registration and sponsorship forms. */
export async function getEventOptions(locale: Locale) {
  const events = await getOpenEvents();
  return events.map((e) => ({
    value: e.slug,
    label: pick(e.title, locale),
    detail: ([e.date ? formatEventDate(e.date, locale) : null, e.venue?.name].filter(Boolean).join(", ")),
  }));
}
