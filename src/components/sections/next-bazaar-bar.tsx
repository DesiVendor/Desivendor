"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Props = {
  /** id of the element that, once scrolled past, brings the bar in (the hero) */
  afterId: string;
  label: string;
  title: string;
  date: string;
  place?: string;
  cta: { href: string; label: string };
};

/**
 * A slim bar that keeps the next bazaar and its booking one tap away once the
 * hero has scrolled out of view. The hero carries the same action, so the page
 * works without it.
 */
export function NextBazaarBar({ afterId, label, title, date, place, cta }: Props) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const target = document.getElementById(afterId);
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0), {
      threshold: 0,
    });
    io.observe(target);
    return () => io.disconnect();
  }, [afterId]);

  return (
    <div
      aria-hidden={!shown}
      inert={!shown}
      className={`on-dark fixed bottom-4 left-4 right-[5.5rem] z-[var(--z-sticky)] mx-auto max-w-3xl rounded-full bg-night text-white shadow-float transition-[opacity,transform] duration-[var(--dur-short)] ease-[var(--ease-out)] sm:left-6 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <div className="flex items-center gap-4 py-2 pl-5 pr-2 sm:pl-6">
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm text-marigold-soft">
            {label}, {date}
          </span>
          <span className="block truncate font-semibold">{place ? `${title}, ${place}` : title}</span>
        </p>
        <Link
          href={cta.href}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-marigold px-5 font-semibold text-midnight transition-colors duration-[var(--dur-micro)] hover:bg-marigold-hover"
        >
          {cta.label}
        </Link>
      </div>
    </div>
  );
}
