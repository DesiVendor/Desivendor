import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { href, pageMetadata } from "@/lib/site-helpers";
import { ButtonLink, Crescent, PageHeader, Section } from "@/components/ui/primitives";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/about", t.about.title, t.about.intro);
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader title={t.about.title} intro={t.about.intro} />

      <Section aria-labelledby="story">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 id="story" className="text-4xl text-night sm:text-5xl">
            {t.about.storyTitle}
          </h2>
          <div className="prose-desi text-ink/90">
            <p>{t.about.story}</p>
          </div>
        </div>
      </Section>

      {/* Mission and vision side by side, framed by the arch */}
      <Section tone="mist">
        <div className="grid gap-8 md:grid-cols-2">
          {[
            { id: "mission", title: t.about.missionTitle, body: t.about.mission, dark: true },
            { id: "vision", title: t.about.visionTitle, body: t.about.vision, dark: false },
          ].map((block) => (
            <section
              key={block.id}
              aria-labelledby={block.id}
              className={`arch px-8 pb-12 pt-28 sm:px-12 ${block.dark ? "night-sky on-dark text-white" : "bg-marigold-soft text-night"}`}
            >
              <Crescent className={`mx-auto mb-6 h-10 w-10 ${block.dark ? "text-marigold" : "text-night"}`} />
              <h2 id={block.id} className="text-center text-4xl">
                {block.title}
              </h2>
              <p className={`mt-5 text-center text-lg leading-relaxed ${block.dark ? "text-white/85" : "text-night/85"}`}>
                {block.body}
              </p>
            </section>
          ))}
        </div>
      </Section>

      {/* A real sequence, so it is numbered */}
      <Section aria-labelledby="how">
        <h2 id="how" className="text-4xl text-night sm:text-5xl">
          {t.about.howTitle}
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {t.about.howSteps.map((step, i) => (
            <li key={step.title} className="relative">
              <span aria-hidden="true" className="font-display text-6xl leading-none text-marigold">
                {i + 1}
              </span>
              <h3 className="mt-3 font-sans text-xl font-semibold text-night">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="mist" aria-labelledby="values">
        <h2 id="values" className="text-4xl text-night sm:text-5xl">
          {t.about.valuesTitle}
        </h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {t.about.values.map((value) => (
            <li key={value.title} className="border-t-2 border-night pt-5">
              <h3 className="font-sans text-xl font-semibold text-night">{value.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{value.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={href(locale, "/vendors/register")}>{t.nav.becomeVendor}</ButtonLink>
          <ButtonLink href={href(locale, "/sponsors/become")} variant="secondary">
            {t.sponsors.becomeTitle}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
