import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { site } from "@/content/site";
import { href, pageMetadata } from "@/lib/site-helpers";
import { PageHeader, Section } from "@/components/ui/primitives";
import { ContactForm } from "@/components/forms/forms";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/contact", t.contact.title, t.contact.intro);
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);

  const channels = [
    { icon: PhoneIcon, label: t.contact.phone, value: site.phone, href: site.phoneHref },
    { icon: WhatsAppIcon, label: "WhatsApp", value: t.common.whatsapp, href: site.whatsapp },
    { icon: MailIcon, label: t.contact.email, value: site.email, href: `mailto:${site.email}` },
    { icon: InstagramIcon, label: "Instagram", value: site.social.instagramHandle, href: site.social.instagram },
    { icon: FacebookIcon, label: "Facebook", value: t.common.joinFacebook, href: site.social.facebookGroup },
    { icon: PinIcon, label: t.contact.location, value: t.contact.locationValue },
  ];

  return (
    <>
      <PageHeader title={t.contact.title} intro={t.contact.intro} />
      <Section>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h2 className="text-section text-night">{t.contact.social}</h2>
            <ul className="mt-6 border-t border-line">
              {channels.map(({ icon: Icon, label, value, href: link }) => (
                <li key={label} className="flex items-start gap-4 border-b border-line py-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-night text-marigold">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 pt-0.5">
                    <span className="block text-sm text-muted">{label}</span>
                    {link ? (
                      <a href={link} className="break-words text-lg font-semibold text-night underline-offset-4 hover:underline">
                        {value}
                      </a>
                    ) : (
                      <span className="text-lg font-semibold text-night">{value}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10 space-y-4 border-l-4 border-marigold pl-5">
              <p>
                <span className="block font-semibold text-night">{t.contact.vendorShortcut}</span>
                <Link href={href(locale, "/vendors/register")} className="text-night underline underline-offset-4">
                  {t.contact.vendorShortcutCta}
                </Link>
              </p>
              <p>
                <span className="block font-semibold text-night">{t.contact.sponsorShortcut}</span>
                <Link href={href(locale, "/sponsors/become")} className="text-night underline underline-offset-4">
                  {t.contact.sponsorShortcutCta}
                </Link>
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <h2 className="text-section text-night">{t.contact.formTitle}</h2>
            <div className="mt-6">
              <ContactForm locale={locale} labels={t.form} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
