import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/site-helpers";
import { PageHeader, Section } from "@/components/ui/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/privacy", t.privacy.title);
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader title={t.privacy.title} />
      <Section>
        <div className="prose-desi">
          {t.privacy.body.map((s) => (
            <section key={s.heading} className="mt-8 first:mt-0">
              <h2 className="font-sans text-xl font-semibold text-night">{s.heading}</h2>
              <p className="mt-2 text-ink/90">{s.text}</p>
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
