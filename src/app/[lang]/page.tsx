import type { Metadata } from "next";
import Link from "next/link";
import { pick } from "@/i18n/config";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { getEvents } from "@/content/events";
import { testimonials, vendors } from "@/content/community";
import { site } from "@/content/site";
import type { EventType } from "@/content/types";
import { formatNumber, formatEventDate, href, pageMetadata } from "@/lib/site-helpers";
import { ButtonLink, Container, Crescent, Section } from "@/components/ui/primitives";
import { EventArch, EventCard, EventGrid } from "@/components/events/event-card";
import { TestimonialList } from "@/components/sections/testimonial-list";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { InstagramIcon, PinIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/", `${t.meta.siteName} | ${t.meta.tagline}`, t.meta.description);
}

const featuredTypes: EventType[] = ["ramadan", "chandRaat", "eidFitr", "eidAdha", "funfair", "fundraising"];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const { upcoming, past } = await getEvents();
  const next = upcoming[0];

  return (
    <>
      {/* Hero: the next bazaar, framed in an arch like a lantern-lit doorway */}
      <section className="night-sky on-dark relative overflow-hidden text-white">
        <Container className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div>
            <h1 className="text-[2.6rem] leading-[1.08] sm:text-6xl lg:text-[4.25rem]">{t.home.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">{t.home.heroBody}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={href(locale, "/vendors/register")}>{t.home.heroVendorCta}</ButtonLink>
              <ButtonLink href={href(locale, "/events")} variant="ghost-light">
                {t.home.heroEventsCta}
              </ButtonLink>
            </div>
          </div>

          {next ? (
            <Link
              href={href(locale, `/events/${next.slug}`)}
              className="lantern-in group mx-auto block w-full max-w-sm rounded-t-[50%]"
            >
              <div className="relative">
                <div className="arch absolute -inset-2 bg-marigold" aria-hidden="true" />
                <EventArch event={next} locale={locale} tone="upcoming" className="relative bg-midnight" sizes="384px" />
              </div>
              <div className="mt-5 text-center">
                <p className="text-sm font-semibold text-marigold-soft">{t.home.nextEvent}</p>
                <p className="mt-1 font-display text-2xl leading-snug group-hover:underline">{pick(next.title, locale)}</p>
                {next.date && <p className="mt-1 text-white/80">{formatEventDate(next.date, locale)}</p>}
                {next.venue && (
                  <p className="mt-1 inline-flex items-center gap-2 text-white/80">
                    <PinIcon className="h-4 w-4" />
                    {next.venue.name}
                  </p>
                )}
              </div>
            </Link>
          ) : (
            <div className="mx-auto text-center">
              <Crescent className="mx-auto h-40 w-40 text-marigold" />
              <a href={site.social.instagram} className="mt-6 inline-flex items-center gap-2 underline underline-offset-4">
                <InstagramIcon />
                {t.common.followInstagram}
              </a>
            </div>
          )}
        </Container>
      </section>

      {/* Community numbers */}
      <section aria-labelledby="stats-title" className="border-b border-line">
        <Container className="py-12">
          <h2 id="stats-title" className="sr-only">
            {t.home.statsTitle}
          </h2>
          <dl className="grid gap-8 text-center sm:grid-cols-3">
            {[
              { value: `${formatNumber(site.stats.instagramFollowers, locale)}+`, label: t.home.stats.instagram },
              { value: `${formatNumber(site.stats.facebookMembers, locale)}+`, label: t.home.stats.facebook },
              { value: String(site.foundedYear), label: t.home.stats.since },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mx-auto mt-1 max-w-[16rem] text-muted">{s.label}</dt>
                <dd className="font-display text-5xl text-night">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Three audiences */}
      <Section aria-labelledby="audiences-title">
        <h2 id="audiences-title" className="max-w-2xl text-4xl leading-tight text-night sm:text-5xl">
          {t.home.audiencesTitle}
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {[
            { title: t.home.vendorsTitle, body: t.home.vendorsBody, cta: t.home.vendorsCta, href: href(locale, "/vendors/register"), accent: "bg-marigold" },
            { title: t.home.sponsorsTitle, body: t.home.sponsorsBody, cta: t.home.sponsorsCta, href: href(locale, "/sponsors/become"), accent: "bg-rani" },
            { title: t.home.visitorsTitle, body: t.home.visitorsBody, cta: t.home.visitorsCta, href: href(locale, "/events"), accent: "bg-night" },
          ].map((a) => (
            <div key={a.title} className="flex flex-col">
              <span className={`mb-6 block h-1 w-16 rounded-full ${a.accent}`} aria-hidden="true" />
              <h3 className="text-3xl text-night">{a.title}</h3>
              <p className="mt-3 flex-1 text-lg leading-relaxed text-ink/85">{a.body}</p>
              <Link
                href={a.href}
                className="mt-6 self-start font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px] hover:decoration-night"
              >
                {a.cta}
              </Link>
            </div>
          ))}
        </div>
      </Section>

      {/* What we organize */}
      <Section tone="mist" aria-labelledby="what-title">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="what-title" className="text-4xl leading-tight text-night sm:text-5xl">
              {t.home.whatTitle}
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{t.home.whatBody}</p>
          </div>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {featuredTypes.map((type) => (
              <li key={type} className="flex gap-4">
                <Crescent className="mt-1 h-6 w-6 shrink-0 text-marigold" />
                <div>
                  <h3 className="font-sans text-lg font-semibold text-night">{t.eventTypes[type]}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{t.eventTypeBlurbs[type]}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Past events */}
      {past.length > 0 && (
        <Section aria-labelledby="past-title">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 id="past-title" className="text-4xl text-night sm:text-5xl">
              {t.home.pastTitle}
            </h2>
            <Link href={href(locale, "/events#past")} className="font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]">
              {t.common.allEvents}
            </Link>
          </div>
          <div className="mt-12">
            <EventGrid>
              {past.slice(0, 3).map((event) => (
                <EventCard key={event.slug} event={event} locale={locale} tone="past" />
              ))}
            </EventGrid>
          </div>
        </Section>
      )}

      {/* Vendor logos scroll by once logos are added in src/content/community.ts */}
      {vendors.some((v) => v.logo) && (
        <section aria-labelledby="vendor-logos-title" className="border-y border-line bg-mist py-14">
          <Container>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <h2 id="vendor-logos-title" className="text-3xl text-night sm:text-4xl">
                {t.home.vendorLogosTitle}
              </h2>
              <Link href={href(locale, "/vendors")} className="font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]">
                {t.home.vendorLogosCta}
              </Link>
            </div>
          </Container>
          <div className="mt-8">
            <LogoMarquee vendors={vendors} label={t.home.vendorLogosTitle} />
          </div>
        </section>
      )}

      {/* Testimonials appear once real quotes are added */}
      {testimonials.length > 0 && (
        <Section tone="mist" aria-labelledby="testimonials-title">
          <h2 id="testimonials-title" className="text-4xl text-night sm:text-5xl">
            {t.home.testimonialsTitle}
          </h2>
          <div className="mt-12">
            <TestimonialList items={testimonials.slice(0, 3)} locale={locale} />
          </div>
        </Section>
      )}

      {/* Closing call to action */}
      <Section tone="night">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-4xl leading-tight sm:text-5xl">{t.vendors.joinTitle}</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/85">{t.vendors.joinBody}</p>
          </div>
          <ButtonLink href={href(locale, "/vendors/register")} className="shrink-0">
            {t.vendors.joinCta}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
