import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { getEventOptions } from "@/lib/event-options";
import { href, pageMetadata } from "@/lib/site-helpers";
import { PageHeader, Section } from "@/components/ui/primitives";
import { VendorRegistrationForm } from "@/components/forms/forms";
import { CheckIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/[lang]/vendors/register">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/vendors/register", t.register.title, t.register.intro);
}

export default async function VendorRegisterPage({ params }: PageProps<"/[lang]/vendors/register">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const events = await getEventOptions(locale);

  return (
    <>
      <PageHeader title={t.register.title} intro={t.register.intro} />
      <Section>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <VendorRegistrationForm locale={locale} labels={t.form} events={events} />
          </div>
          <aside className="space-y-5 lg:col-span-4 lg:col-start-9 lg:pt-1">
            <h2 className="text-title text-night">{t.vendors.whyTitle}</h2>
            <ul className="space-y-3 text-muted">
              {t.vendors.why.map((reason) => (
                <li key={reason} className="flex gap-3">
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-marigold-text" />
                  {reason}
                </li>
              ))}
            </ul>
            <p className="rounded-xl bg-mist px-4 py-3 text-sm text-night">{t.register.noPayment}</p>
            <a href={href(locale, "/privacy")} className="block text-sm text-muted underline underline-offset-4">
              {t.footer.privacy}
            </a>
          </aside>
        </div>
      </Section>
    </>
  );
}
