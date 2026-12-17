import Image from "next/image";
import Link from "next/link";
import { pick, type Locale } from "@/i18n/config";
import type { DesiEvent } from "@/content/types";
import { dateParts, formatEventDate, href } from "@/lib/site-helpers";
import { Crescent, cx } from "@/components/ui/primitives";
import { PinIcon } from "@/components/ui/icons";

/**
 * Arch-topped visual for an event: the poster if there is one,
 * otherwise the date set large inside the arch.
 */
export function EventArch({
  event,
  locale,
  tone,
  className,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: {
  event: DesiEvent;
  locale: Locale;
  tone: "upcoming" | "past";
  className?: string;
  sizes?: string;
}) {
  const parts = event.date ? dateParts(event.date, locale) : null;
  const cover = event.cover ?? event.poster ?? event.photos?.[0];

  return (
    <div
      className={cx(
        "arch relative flex w-full flex-col items-center justify-end overflow-hidden pb-[12%] text-center",
        tone === "upcoming" ? "night-sky aspect-[4/5] text-white" : "aspect-[4/3] bg-marigold-soft text-night sm:aspect-[4/5]",
        className,
      )}
    >
      {cover ? (
        <Image src={cover.src} alt={pick(cover.alt, locale)} fill sizes={sizes} className="object-cover" />
      ) : (
        <>
          <Crescent
            className={cx(
              "absolute left-1/2 -translate-x-1/2",
              parts ? "top-[18%] h-[22%] w-[22%]" : "top-1/2 h-[30%] w-[30%] -translate-y-1/3",
              tone === "upcoming" ? "text-marigold" : "text-night/80",
            )}
          />
          {parts ? (
            <div className="relative">
              <p className="num text-[clamp(4rem,12vw,6.5rem)] font-bold leading-none tracking-[-0.04em]">{parts.day}</p>
              <p className="mt-1 text-lg font-semibold capitalize">
                {parts.month} {parts.year}
              </p>
              <p className={cx("text-sm capitalize", tone === "upcoming" ? "text-white/75" : "text-night/70")}>
                {parts.weekday}
              </p>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export function EventCard({
  event,
  locale,
  tone,
  onDark = false,
}: {
  event: DesiEvent;
  locale: Locale;
  tone: "upcoming" | "past";
  /** Set when the card sits on a night band, so its text swaps to light colours. */
  onDark?: boolean;
}) {
  const title = pick(event.title, locale);
  const meta = onDark ? "text-white/75" : "text-muted";
  return (
    <article className="group relative flex flex-col">
      <EventArch event={event} locale={locale} tone={tone} />
      <div className="mt-5 flex flex-1 flex-col">
        <h3 className={cx("text-title", onDark ? "text-white" : "text-night")}>
          <Link href={href(locale, `/events/${event.slug}`)} className="after:absolute after:inset-0 group-hover:underline">
            {title}
          </Link>
        </h3>
        {event.date && (
          <time dateTime={event.date} className={cx("mt-2 block font-semibold", tone === "upcoming" && !onDark ? "text-rani" : meta)}>
            {formatEventDate(event.date, locale)}
          </time>
        )}
        {event.venue && (
          <p className={cx("mt-1 inline-flex items-start gap-2", meta)}>
            <PinIcon className="mt-0.5 h-5 w-5 shrink-0" />
            {event.venue.name}
          </p>
        )}
        <p className={cx("mt-3", onDark ? "text-white/85" : "text-ink/85")}>{pick(event.summary, locale)}</p>
      </div>
    </article>
  );
}

export function EventGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
