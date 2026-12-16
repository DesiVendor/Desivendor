import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { getEventOptions } from "@/lib/event-options";
import { href, pageMetadata } from "@/lib/site-helpers";
import { PageHeader, Section } from "@/components/ui/primitives";
import { SponsorInquiryForm } from "@/components/forms/forms";

export async function generateMetadata({ params }: PageProps<"/[lang]/sponsors/become">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/sponsors/become", t.sponsorForm.title, t.sponsorForm.intro);
}

export default async function BecomeSponsorPage({ params }: PageProps<"/[lang]/sponsors/become">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const events = await getEventOptions(locale);

  return (
    <>
      <PageHeader title={t.sponsorForm.title} intro={t.sponsorForm.intro} />
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1.5fr_0.5fr]">
          <div className="max-w-3xl">
            <SponsorInquiryForm locale={locale} labels={t.form} events={events} />
          </div>
          <aside className="space-y-6">
            <h2 className="font-sans text-lg font-semibold text-night">{t.sponsors.benefitsTitle}</h2>
            <ul className="space-y-4">
              {t.sponsors.benefits.map((b) => (
                <li key={b.title}>
                  <p className="font-semibold text-night">{b.title}</p>
                  <p className="text-sm text-muted">{b.body}</p>
                </li>
              ))}
            </ul>
            <a href={href(locale, "/privacy")} className="block text-sm text-muted underline underline-offset-4">
              {t.footer.privacy}
            </a>
          </aside>
        </div>
      </Section>
    </>
  );
}
