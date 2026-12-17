import Image from "next/image";
import { cx } from "@/components/ui/primitives";

/**
 * To use the official Desi Vendors logo, save it as /public/brand/logo.png
 * (square, at least 512×512) and set this to "/brand/logo.png".
 */
const OFFICIAL_LOGO: string | null = null;

export function LogoMark({ className }: { className?: string }) {
  if (OFFICIAL_LOGO) {
    return (
      <Image src={OFFICIAL_LOGO} alt="" width={96} height={96} className={cx("rounded-full", className)} priority />
    );
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="31" fill="#16224a" />
      <circle cx="32" cy="32" r="27.5" fill="none" stroke="#e3a21a" strokeWidth="2" />
      <path d="M36 14a18 18 0 1 0 14 29 14.5 14.5 0 1 1-14-29Z" fill="#5fa8d3" />
      <circle cx="41" cy="22" r="1.6" fill="#e3a21a" />
    </svg>
  );
}

export function Logo({
  tone = "dark",
  tagline,
  className,
}: {
  tone?: "dark" | "light";
  /** Shown under the wordmark; the header leaves it out to keep the bar to one line. */
  tagline?: string;
  className?: string;
}) {
  return (
    <span className={cx("inline-flex items-center gap-3", className)}>
      <LogoMark className="h-10 w-10 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={cx("font-wordmark text-2xl", tone === "light" ? "text-white" : "text-night")}>
          Desi Vendors
        </span>
        {tagline && (
          <span className={cx("mt-1.5 text-sm", tone === "light" ? "text-marigold-soft" : "text-marigold-text")}>
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
