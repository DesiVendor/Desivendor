import Image from "next/image";
import { cx } from "@/components/ui/primitives";

/** The official Desi Vendors badge, cropped square on its own dark ground. */
export const LOGO_SRC = "/brand/logo-512.png";

export function LogoMark({ className }: { className?: string }) {
  return <Image src={LOGO_SRC} alt="" width={96} height={96} className={cx("rounded-full", className)} priority />;
}

export function Logo({
  tone = "dark",
  tagline,
  className,
  markClassName = "h-11 w-11",
}: {
  tone?: "dark" | "light";
  /** Shown under the wordmark; the header leaves it out to keep the bar to one line. */
  tagline?: string;
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cx("inline-flex items-center gap-3", className)}>
      <LogoMark className={cx("shrink-0", markClassName)} />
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
