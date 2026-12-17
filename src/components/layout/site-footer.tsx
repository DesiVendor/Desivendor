import { ConsentSettingsLink } from "@/components/analytics/analytics";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { site } from "@/content/site";
import { href } from "@/lib/site-helpers";
import { Container } from "@/components/ui/primitives";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
import { Logo } from "./logo";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const explore = [
    { href: href(locale, "/about"), label: t.nav.about },
    { href: href(locale, "/events"), label: t.nav.events },
    { href: href(locale, "/gallery"), label: t.nav.gallery },
    { href: href(locale, "/testimonials"), label: t.nav.testimonials },
  ];
  const involved = [
    { href: href(locale, "/vendors/register"), label: t.nav.becomeVendor },
    { href: href(locale, "/vendors"), label: t.nav.vendors },
    { href: href(locale, "/sponsors/become"), label: t.sponsors.becomeTitle },
    { href: href(locale, "/contact"), label: t.nav.contact },
  ];

  return (
    <footer className="on-dark bg-midnight text-white">
      {/* The mast: the wordmark set large, the tagline and what we do beside it */}
      <Container className="grid gap-8 border-b border-white/15 pb-12 pt-20 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Logo tone="light" markClassName="h-16 w-16" />
          <p className="mt-6 font-wordmark text-[clamp(2.5rem,6vw,5.5rem)] leading-none text-marigold-soft">{t.meta.tagline}</p>
        </div>
        <div className="lg:col-span-5">
          <p className="max-w-md text-lead text-white/80">{t.footer.about}</p>
          <p className="mt-3 text-sm text-white/65">{t.common.poweredBy}</p>
        </div>
      </Container>
      <Container className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <FooterList title={t.footer.explore} items={explore} className="lg:col-span-3" />
        <FooterList title={t.footer.getInvolved} items={involved} className="lg:col-span-4" />

        <div className="lg:col-span-5">
          <h2 className="font-sans text-base font-semibold text-marigold-soft">{t.nav.contact}</h2>
          <ul className="mt-4 space-y-3 text-white/85">
            <li>
              <a href={site.phoneHref} className="inline-flex items-center gap-3 hover:text-white">
                <PhoneIcon className="h-5 w-5 text-marigold" />
                {site.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex items-center gap-3 break-all hover:text-white">
                <MailIcon className="h-5 w-5 shrink-0 text-marigold" />
                {site.email}
              </a>
            </li>
            <li>
              <a href={site.social.instagram} className="inline-flex items-center gap-3 hover:text-white">
                <InstagramIcon className="h-5 w-5 text-marigold" />
                {site.social.instagramHandle}
              </a>
            </li>
            <li>
              <a href={site.social.facebookGroup} className="inline-flex items-center gap-3 hover:text-white">
                <FacebookIcon className="h-5 w-5 text-marigold" />
                {t.common.joinFacebook}
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <Container className="flex flex-col gap-3 border-t border-white/15 py-6 text-sm text-white/60 sm:flex-row sm:justify-between">
        <p>
          © {site.name}, {t.contact.locationValue}
        </p>
        <span className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={href(locale, "/privacy")} className="underline-offset-4 hover:text-white hover:underline">
            {t.footer.privacy}
          </Link>
          <ConsentSettingsLink label={t.consent.settings} />
        </span>
      </Container>
    </footer>
  );
}

function FooterList({
  title,
  items,
  className,
}: {
  title: string;
  items: { href: string; label: string }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <h2 className="font-sans text-base font-semibold text-marigold-soft">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="text-white/85 underline-offset-4 hover:text-white hover:underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
