import Image from "next/image";
import type { Vendor } from "@/content/types";
import { instagramUrl } from "@/lib/site-helpers";

/**
 * A slowly scrolling ribbon of vendor logos (or names, until a logo is added).
 * - The list is rendered twice so the loop is seamless; the copy is hidden from screen readers.
 * - Pauses on hover and keyboard focus, and stays still for people who prefer reduced motion.
 */
export function LogoMarquee({ vendors, label }: { vendors: Vendor[]; label: string }) {
  if (vendors.length === 0) return null;

  // Repeat short lists so the ribbon is always wider than the screen.
  const repeats = Math.max(1, Math.ceil(8 / vendors.length));
  const row = Array.from({ length: repeats }, () => vendors).flat();
  const duration = `${Math.max(20, row.length * 3)}s`;

  const renderRow = (hidden: boolean) => (
    <ul className="marquee-track flex shrink-0 items-center gap-6 pr-6" aria-hidden={hidden || undefined}>
      {row.map((v, i) => {
        // Only the first copy of each vendor is read out; repeats are decorative.
        const decorative = hidden || i >= vendors.length;
        const link = v.website ?? (v.instagram ? instagramUrl(v.instagram) : undefined);
        const logo = v.logo ? (
          <Image
            src={v.logo.src}
            alt={decorative ? "" : v.name}
            width={v.logo.width}
            height={v.logo.height}
            sizes="96px"
            className="h-24 w-24 object-contain"
          />
        ) : (
          <span className="text-center font-display font-bold tracking-[-0.02em] text-xl leading-tight text-night">{v.name}</span>
        );
        return (
          <li
            key={`${v.slug}-${i}`}
            aria-hidden={decorative && !hidden ? true : undefined}
            className={`flex h-32 shrink-0 items-center justify-center rounded-[var(--radius-card)] border border-line bg-white ${v.logo ? "w-32 px-4" : "w-52 px-5"}`}
          >
            {link ? (
              <a href={link} rel="noopener" tabIndex={decorative ? -1 : undefined} className="flex h-full w-full items-center justify-center">
                {logo}
              </a>
            ) : (
              logo
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      role="region"
      aria-label={label}
      className="marquee group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      style={{ ["--marquee-duration" as string]: duration }}
    >
      <div className="marquee-inner flex w-max">
        {renderRow(false)}
        {renderRow(true)}
      </div>
    </div>
  );
}
