import { cx } from "@/components/ui/primitives";
import Image from "next/image";
import { pick, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import type { Sponsor, Vendor } from "@/content/types";
import { instagramUrl } from "@/lib/site-helpers";
import { InstagramIcon } from "@/components/ui/icons";

export function VendorList({ vendors, locale }: { vendors: Vendor[]; locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <ul className={cx("grid gap-6 sm:grid-cols-2", vendors.length % 3 === 1 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
      {vendors.map((v) => (
        <li key={v.slug} className="flex gap-4 rounded-[var(--radius-card)] border border-line p-5">
          {v.logo ? (
            <Image
              src={v.logo.src}
              alt=""
              width={80}
              height={80}
              sizes="80px"
              className="h-20 w-20 shrink-0 object-contain"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-marigold-soft font-display font-bold tracking-[-0.02em] text-2xl text-night"
            >
              {v.name.charAt(0)}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="font-sans text-lg font-semibold text-night">{v.name}</h3>
            <p className="text-sm text-muted">{pick(v.category, locale)}</p>
            {v.description && <p className="mt-2 text-ink/85">{pick(v.description, locale)}</p>}
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
              {v.website && (
                <a href={v.website} className="text-night underline underline-offset-4" rel="noopener">
                  {t.vendors.visit} <span className="sr-only">{v.name}</span>
                </a>
              )}
              {v.instagram && (
                <a
                  href={instagramUrl(v.instagram)}
                  className="inline-flex items-center gap-1 text-night underline underline-offset-4"
                  rel="noopener"
                >
                  <InstagramIcon className="h-4 w-4" />
                  {t.vendors.instagram} <span className="sr-only">{v.name}</span>
                </a>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SponsorWall({ sponsors }: { sponsors: Sponsor[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {sponsors.map((s) => {
        const content = s.logo ? (
          <Image src={s.logo} alt={s.name} width={320} height={320} sizes="200px" className="h-24 w-auto max-w-full object-contain sm:h-32" />
        ) : (
          <span className="font-display font-bold tracking-[-0.02em] text-xl text-night">{s.name}</span>
        );
        return (
          <li key={s.slug} className="flex h-36 items-center justify-center rounded-[var(--radius-card)] border border-line bg-white p-5 sm:h-48 sm:p-6">
            {s.website ? (
              <a href={s.website} rel="noopener" className="flex h-full w-full items-center justify-center">
                {content}
              </a>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ul>
  );
}
