import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { sponsors } from "@/content/community";
import { href, pageMetadata } from "@/lib/site-helpers";
import { ButtonLink, EmptyState, PageHeader, Section } from "@/components/ui/primitives";
import { SponsorWall } from "@/components/sections/community-lists";

export async function generateMetadata({ params }: PageProps<"/[lang]/sponsors">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/sponsors", t.sponsors.title, t.sponsors.intro);
}

export default async function SponsorsPage({ params }: PageProps<"/[lang]/sponsors">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader title={t.sponsors.title} intro={t.sponsors.intro} />

      <Section>
        {sponsors.length ? (
          <SponsorWall sponsors={sponsors} />
        ) : (
          <EmptyState
            action={<ButtonLink href={href(locale, "/sponsors/become")}>{t.sponsors.becomeCta}</ButtonLink>}
          >
            {t.sponsors.empty}
          </EmptyState>
        )}
      </Section>

      <Section tone="mist" aria-labelledby="benefits">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="benefits" className="text-4xl leading-tight text-night sm:text-5xl">
              {t.sponsors.becomeTitle}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">{t.sponsors.becomeBody}</p>
            <ButtonLink href={href(locale, "/sponsors/become")} variant="secondary" className="mt-8">
              {t.sponsors.becomeCta}
            </ButtonLink>
          </div>
          <div>
            <h3 className="font-sans text-xl font-semibold text-night">{t.sponsors.benefitsTitle}</h3>
            <ul className="mt-6 grid gap-8 sm:grid-cols-2">
              {t.sponsors.benefits.map((b) => (
                <li key={b.title} className="border-t-2 border-rani pt-4">
                  <h4 className="font-sans text-lg font-semibold text-night">{b.title}</h4>
                  <p className="mt-1 leading-relaxed text-muted">{b.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}
