import type { Metadata } from "next";
import Image from "next/image";
import { pick } from "@/i18n/config";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { href, pageMetadata } from "@/lib/site-helpers";
import { ButtonLink, Crescent, PageHeader, Section } from "@/components/ui/primitives";

const STORY_PHOTO = {
  src: "/events/eid-mela-2024/bazaar-floor.jpg",
  alt: {
    en: "Two women smiling beside a jewellery stall at the Eid Mela",
    fr: "Deux femmes souriantes près d’un kiosque de bijoux à la Mela de l’Aïd",
  },
  caption: { en: "Eid Mela, April 2024", fr: "Mela de l’Aïd, avril 2024" },
};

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
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div>
            <h2 id="story" className="text-4xl text-night sm:text-5xl">
              {t.about.storyTitle}
            </h2>
            <div className="prose-desi mt-6 text-ink/90">
              <p>{t.about.story}</p>
            </div>
          </div>
          <figure className="mx-auto w-full max-w-md">
            <div className="relative">
              <div className="arch absolute -inset-2 bg-marigold" aria-hidden="true" />
              <div className="arch relative aspect-[4/5] overflow-hidden bg-mist">
                <Image
                  src={STORY_PHOTO.src}
                  alt={pick(STORY_PHOTO.alt, locale)}
                  fill
                  sizes="(min-width: 1024px) 28rem, 90vw"
                  className="object-cover object-[50%_35%]"
                />
              </div>
            </div>
            <figcaption className="mt-4 text-center text-sm text-muted">{pick(STORY_PHOTO.caption, locale)}</figcaption>
          </figure>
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
