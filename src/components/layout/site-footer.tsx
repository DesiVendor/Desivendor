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
    <footer className="night-sky on-dark border-t border-white/10 bg-midnight text-white">
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)]">
        <div>
          <Logo tone="light" tagline={t.meta.tagline} />
          <p className="mt-5 max-w-sm leading-relaxed text-white/75">{t.footer.about}</p>
          <p className="mt-3 text-sm text-white/60">{t.common.poweredBy}</p>
        </div>

        <FooterList title={t.footer.explore} items={explore} />
        <FooterList title={t.footer.getInvolved} items={involved} />

        <div>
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
        <Link href={href(locale, "/privacy")} className="underline-offset-4 hover:text-white hover:underline">
          {t.footer.privacy}
        </Link>
      </Container>
    </footer>
  );
}

function FooterList({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <div>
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
