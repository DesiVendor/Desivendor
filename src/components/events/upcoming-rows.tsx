import Link from "next/link";
import { pick, type Locale } from "@/i18n/config";
import type { DesiEvent } from "@/content/types";
import { dateParts, href } from "@/lib/site-helpers";
import { ButtonLink, cx } from "@/components/ui/primitives";
import { PinIcon } from "@/components/ui/icons";

/**
 * Upcoming events as dated rows: the day set large, the name and place, and
 * the way to book. Read like a schedule, the way event sites list their dates.
 */
export function UpcomingRows({
  events,
  locale,
  labels,
  className,
}: {
  events: DesiEvent[];
  locale: Locale;
  labels: { book: string; view: string };
  className?: string;
}) {
  return (
    <ol className={cx("border-t border-line", className)}>
      {events.map((event) => {
        const d = event.date ? dateParts(event.date, locale) : null;
        const eventHref = href(locale, `/events/${event.slug}`);
        return (
          <li key={event.slug} className="grid gap-6 border-b border-line py-8 md:grid-cols-12 md:items-center">
            {d && (
              <time dateTime={event.date} className="flex items-baseline gap-3 md:col-span-3 md:flex-col md:gap-0">
                <span className="num text-[clamp(3.5rem,6vw,5.5rem)] font-bold leading-none tracking-[-0.04em] text-night">
                  {d.day}
                </span>
                <span className="text-lg font-semibold capitalize text-night">
                  {d.month} {d.year}
                  <span className="block text-base font-normal capitalize text-muted">{d.weekday}</span>
                </span>
              </time>
            )}
            <div className="md:col-span-5">
              <h3 className="text-title text-night">
                <Link href={eventHref} className="hover:underline">
                  {pick(event.title, locale)}
                </Link>
              </h3>
              {event.venue && (
                <p className="mt-2 flex items-center gap-2 text-muted">
                  <PinIcon className="h-5 w-5 shrink-0 text-marigold-text" />
                  {event.venue.name}
                </p>
              )}
              {event.summary && <p className="mt-2 max-w-prose text-ink/85">{pick(event.summary, locale)}</p>}
            </div>
            <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
              {event.floorPlan && event.registrationOpen !== false ? (
                <ButtonLink href={`${eventHref}#plan`} variant="secondary">
                  {labels.book}
                </ButtonLink>
              ) : null}
              <Link
                href={eventHref}
                className="inline-flex min-h-12 items-center px-2 font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]"
              >
                {labels.view}
              </Link>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
