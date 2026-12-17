import type { Metadata, Viewport } from "next";
import "../globals.css";
import { rethink, rozha } from "../fonts";
import { locales, localeNames, localeTags, type Locale } from "@/i18n/config";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { site } from "@/content/site";
import { href } from "@/lib/site-helpers";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Logo } from "@/components/layout/logo";
import { ArchClipDefs } from "@/components/ui/primitives";
import { JsonLd, organizationJsonLd } from "@/lib/json-ld";
import { WhatsAppIcon } from "@/components/ui/icons";
import { Analytics } from "@/components/analytics/analytics";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} | ${t.meta.tagline}`, template: `%s | ${site.name}` },
    description: t.meta.description,
    applicationName: site.name,
    formatDetection: { telephone: true, email: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#16224a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const other: Locale = locale === "en" ? "fr" : "en";

  const navItems = [
    // Events first: it is why most people come. Testimonials live in the footer.
    { href: href(locale, "/events"), label: t.nav.events },
    { href: href(locale, "/vendors"), label: t.nav.vendors },
    { href: href(locale, "/sponsors"), label: t.nav.sponsors },
    { href: href(locale, "/gallery"), label: t.nav.gallery },
    { href: href(locale, "/about"), label: t.nav.about },
    { href: href(locale, "/contact"), label: t.nav.contact },
  ];

  return (
    <html lang={localeTags[locale]} className={`${rozha.variable} ${rethink.variable} overflow-x-clip`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip antialiased">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-marigold px-5 py-3 font-semibold text-midnight focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t.nav.skip}
        </a>
        <ArchClipDefs />
        <SiteHeader
          logo={<Logo />}
          homeHref={href(locale)}
          items={navItems}
          cta={{ href: href(locale, "/vendors/register"), label: t.nav.becomeVendor }}
          labels={{ primary: t.nav.primary, menu: t.nav.menu, close: t.nav.close, language: t.nav.language }}
          switchLocale={{ label: localeNames[other], lang: localeTags[other], from: locale, to: other }}
        />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter locale={locale} />
        <Analytics
          labels={{
            text: t.consent.text,
            accept: t.consent.accept,
            decline: t.consent.decline,
            policy: t.footer.privacy,
            policyHref: href(locale, "/privacy"),
          }}
        />
        <a
          href={site.whatsapp}
          rel="noopener"
          title={t.common.whatsapp}
          className="fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-paper shadow-float transition-transform duration-[var(--dur-micro)] hover:-translate-y-0.5"
        >
          <WhatsAppIcon className="h-7 w-7" />
          <span className="sr-only">{t.common.whatsapp}</span>
        </a>
        <JsonLd data={organizationJsonLd(locale)} />
      </body>
    </html>
  );
}
