import { cacheLife } from "next/cache";
import type { DesiEvent } from "../types";
import ramadanBazaar2027 from "./2027-02-montreal-ramadan-bazaar";
import ramadanBazaar2027RamadanEdition from "./2027-02-montreal-ramadan-bazaar-ramadan-edition";
import multiculturalBazaar2026 from "./2026-montreal-multicultural-bazaar";
import pastPlaceholders from "./past-placeholders";

/**
 * Every event on the site. To add one: create a file in this folder
 * (copy an existing one), import it here and add it to the list.
 */
export const allEvents: DesiEvent[] = [
  ramadanBazaar2027,
  ramadanBazaar2027RamadanEdition,
  multiculturalBazaar2026,
  ...pastPlaceholders,
];

/**
 * Today's date in Montreal as "YYYY-MM-DD".
 * Cached for an hour so pages stay static and fast, while events still
 * move from "upcoming" to "past" on their own after the day ends.
 */
export async function todayInMontreal(): Promise<string> {
  "use cache";
  cacheLife("hours");
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isUpcoming(event: DesiEvent, today: string): boolean {
  if (event.status) return event.status === "upcoming";
  if (!event.date) return true;
  return (event.endDate ?? event.date) >= today;
}

export async function getEvents() {
  const today = await todayInMontreal();
  const upcoming = allEvents
    .filter((e) => isUpcoming(e, today))
    .sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"));
  const past = allEvents
    .filter((e) => !isUpcoming(e, today))
    .sort((a, b) => (b.date ?? "0000").localeCompare(a.date ?? "0000"));
  return { upcoming, past };
}

export async function getEventStatus(event: DesiEvent): Promise<"upcoming" | "past"> {
  return isUpcoming(event, await todayInMontreal()) ? "upcoming" : "past";
}

export function getEventBySlug(slug: string): DesiEvent | undefined {
  return allEvents.find((e) => e.slug === slug);
}

/** Events vendors can pick in the registration form. */
export async function getOpenEvents(): Promise<DesiEvent[]> {
  const { upcoming } = await getEvents();
  return upcoming.filter((e) => e.registrationOpen !== false);
}
