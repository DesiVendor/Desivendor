import type { Metadata, Viewport } from "next";
import "../globals.css";
import { figtree, rozha } from "../fonts";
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
    { href: href(locale, "/about"), label: t.nav.about },
    { href: href(locale, "/events"), label: t.nav.events },
    { href: href(locale, "/vendors"), label: t.nav.vendors },
    { href: href(locale, "/sponsors"), label: t.nav.sponsors },
    { href: href(locale, "/gallery"), label: t.nav.gallery },
    { href: href(locale, "/testimonials"), label: t.nav.testimonials },
    { href: href(locale, "/contact"), label: t.nav.contact },
  ];

  return (
    <html lang={localeTags[locale]} className={`${rozha.variable} ${figtree.variable} overflow-x-clip`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip antialiased">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-marigold px-5 py-3 font-semibold text-midnight focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t.nav.skip}
        </a>
        <ArchClipDefs />
        <SiteHeader
          logo={<Logo tagline={t.meta.tagline} />}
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
        <a
          href={site.whatsapp}
          rel="noopener"
          className="fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-4 font-semibold text-night shadow-float ring-1 ring-line transition-transform hover:-translate-y-0.5 sm:px-5"
        >
          <WhatsAppIcon className="h-6 w-6 text-whatsapp" />
          <span className="max-sm:sr-only">{t.common.whatsapp}</span>
        </a>
        <JsonLd data={organizationJsonLd(locale)} />
      </body>
    </html>
  );
}
