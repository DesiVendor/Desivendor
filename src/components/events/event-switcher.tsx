import Link from "next/link";
import { pick, type Locale } from "@/i18n/config";
import type { DesiEvent } from "@/content/types";
import { href } from "@/lib/site-helpers";
import { localeTags } from "@/i18n/config";
import { cx } from "@/components/ui/primitives";

function shortDate(date: string, locale: Locale) {
  const d = new Date(`${date}T12:00:00Z`);
  return new Intl.DateTimeFormat(localeTags[locale], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(d);
}

/**
 * Top-of-page choice between the bazaars vendors can book.
 * Each option opens that event's page at its booth planner.
 */
export function EventSwitcher({
  events,
  currentSlug,
  locale,
  label,
}: {
  events: DesiEvent[];
  currentSlug: string;
  locale: Locale;
  label: string;
}) {
  if (events.length < 2) return null;
  return (
    <nav aria-label={label} className="border-b border-line bg-marigold-soft">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
        <p className="font-semibold text-night">{label}</p>
        <ul className="flex flex-wrap gap-2">
          {events.map((e) => {
            const current = e.slug === currentSlug;
            return (
              <li key={e.slug}>
                <Link
                  href={`${href(locale, `/events/${e.slug}`)}#plan`}
                  aria-current={current ? "page" : undefined}
                  className={cx(
                    "flex min-h-12 flex-col justify-center rounded-2xl border px-4 py-1.5 leading-tight transition-colors",
                    current ? "border-night bg-night text-white" : "border-night/40 bg-paper text-night hover:border-night",
                  )}
                >
                  <span className="font-semibold">{e.date ? shortDate(e.date, locale) : pick(e.title, locale)}</span>
                  <span className={cx("text-sm", current ? "text-white/80" : "text-muted")}>{pick(e.title, locale)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
