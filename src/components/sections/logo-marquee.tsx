import Image from "next/image";
import type { Vendor } from "@/content/types";
import { instagramUrl } from "@/lib/site-helpers";

/**
 * A slowly scrolling ribbon of vendor logos.
 * - The list is rendered twice so the loop is seamless; the copy is hidden from screen readers.
 * - Pauses on hover and keyboard focus, and stays still for people who prefer reduced motion.
 */
export function LogoMarquee({ vendors, label }: { vendors: Vendor[]; label: string }) {
  const withLogos = vendors.filter((v) => v.logo);
  if (withLogos.length === 0) return null;

  // Repeat short lists so the ribbon is always wider than the screen.
  const repeats = Math.max(1, Math.ceil(8 / withLogos.length));
  const row = Array.from({ length: repeats }, () => withLogos).flat();
  const duration = `${Math.max(20, row.length * 4)}s`;

  const renderRow = (hidden: boolean) => (
    <ul className="marquee-track flex shrink-0 items-center gap-6 pr-6" aria-hidden={hidden || undefined}>
      {row.map((v, i) => {
        const link = v.website ?? (v.instagram ? instagramUrl(v.instagram) : undefined);
        const logo = (
          <Image
            src={v.logo!.src}
            alt={hidden ? "" : v.name}
            width={v.logo!.width}
            height={v.logo!.height}
            sizes="160px"
            className="h-16 w-auto max-w-[9rem] object-contain"
          />
        );
        return (
          <li
            key={`${v.slug}-${i}`}
            className="flex h-28 w-44 shrink-0 items-center justify-center rounded-[var(--radius-card)] border border-line bg-white px-5"
          >
            {link ? (
              <a href={link} rel="noopener" tabIndex={hidden ? -1 : undefined} className="flex h-full w-full items-center justify-center">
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
