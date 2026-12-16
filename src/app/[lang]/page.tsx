import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pick } from "@/i18n/config";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { allEvents, getEvents } from "@/content/events";
import { testimonials, vendors } from "@/content/community";
import { moments } from "@/content/moments";
import { site } from "@/content/site";
import type { EventType, Photo } from "@/content/types";
import { formatEventDate, formatNumber, href, pageMetadata } from "@/lib/site-helpers";
import { ButtonLink, Container, Crescent, Section } from "@/components/ui/primitives";
import { EventCard, EventGrid } from "@/components/events/event-card";
import { TestimonialList } from "@/components/sections/testimonial-list";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { VideoEmbed } from "@/components/ui/video-embed";
import { fill } from "@/lib/fill";
import { ArrowUpRightIcon, PinIcon, TicketIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/", `${t.meta.siteName} | ${t.meta.tagline}`, t.meta.description);
}

const featuredTypes: EventType[] = ["ramadan", "chandRaat", "eidFitr", "eidAdha", "funfair", "fundraising"];
const HERO_IMAGE = "/events/eid-mela-2024/bazaar-floor-wide.jpg";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const { upcoming, past } = await getEvents();
  const next = upcoming[0];

  // On the home page, lead with past events that have photos.
  const pastShowcase = [...past].sort((a, b) => Number(!!b.cover) - Number(!!a.cover)).slice(0, 3);

  // A mosaic of real photos, skipping the ones already used as event covers above.
  const covers = new Set(allEvents.map((e) => e.cover?.src));
  const eventPhotos = allEvents.flatMap((e) => e.photos ?? []).filter((p) => !covers.has(p.src));
  const mosaic: Photo[] = [eventPhotos[0], moments[0], eventPhotos[3], moments[1], eventPhotos[1]]
    .filter((p): p is Photo => Boolean(p))
    .slice(0, 5);

  const paths = [
    { title: t.home.vendorsTitle, body: t.home.vendorsBody, cta: t.home.vendorsCta, href: href(locale, "/vendors/register") },
    { title: t.home.sponsorsTitle, body: t.home.sponsorsBody, cta: t.home.sponsorsCta, href: href(locale, "/sponsors/become") },
    { title: t.home.visitorsTitle, body: t.home.visitorsBody, cta: t.home.visitorsCta, href: href(locale, "/events") },
  ];

  return (
    <>
      {/* Hero: a real photo from our bazaar floor, with the next event pinned below the call to action */}
      <section className="on-dark relative isolate overflow-hidden bg-midnight text-white">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[65%_30%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 hero-scrim"
        />
        <Container className="flex min-h-[min(calc(100svh-4.5rem),50rem)] flex-col justify-center py-14 lg:py-16">
          <div className="max-w-2xl">
            <h1 className="text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[4rem]">{t.home.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">{t.home.heroBody}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={href(locale, "/vendors/register")}>{t.home.heroVendorCta}</ButtonLink>
              <ButtonLink href={href(locale, "/events")} variant="ghost-light">
                {t.home.heroEventsCta}
              </ButtonLink>
            </div>
          </div>

          {next && (
            <Link
              href={href(locale, `/events/${next.slug}`)}
              className="lantern-in group mt-10 flex max-w-2xl flex-col gap-4 rounded-[var(--radius-card)] border border-white/15 bg-midnight p-5 shadow-float transition-colors hover:border-marigold sm:flex-row sm:items-center sm:gap-6"
            >
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-marigold text-midnight">
                <Crescent className="h-8 w-8" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-marigold-soft">{t.home.nextEventShort}</span>
                <span className="mt-0.5 block font-display text-2xl leading-snug group-hover:underline">
                  {pick(next.title, locale)}
                </span>
                <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-white/80">
                  {next.date && <span>{formatEventDate(next.date, locale)}</span>}
                  {next.venue && (
                    <span className="inline-flex items-center gap-1.5">
                      <PinIcon className="h-4 w-4" />
                      {next.venue.name}
                    </span>
                  )}
                  {next.freeEntry && (
                    <span className="inline-flex items-center gap-1.5">
                      <TicketIcon className="h-4 w-4" />
                      {t.common.freeEntry}
                    </span>
                  )}
                </span>
              </span>
              <ArrowUpRightIcon className="hidden h-6 w-6 shrink-0 text-marigold-soft sm:block" />
            </Link>
          )}
        </Container>
      </section>

      {/* Three clear next steps, one per audience */}
      <Section aria-labelledby="paths-title">
        <h2 id="paths-title" className="max-w-2xl text-4xl leading-tight text-night sm:text-5xl">
          {t.home.audiencesTitle}
        </h2>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {paths.map((p) => (
            <li key={p.href}>
              <Link
                href={p.href}
                className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-7 transition-[border-color,box-shadow] hover:border-night hover:shadow-card"
              >
                <span className="flex items-start justify-between gap-4">
                  <h3 className="text-3xl text-night">{p.title}</h3>
                  <ArrowUpRightIcon className="mt-1.5 h-6 w-6 shrink-0 text-marigold-text transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
                <p className="mt-3 flex-1 text-lg leading-relaxed text-ink/85">{p.body}</p>
                <span className="mt-6 font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]">
                  {p.cta}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Vendors who have joined us, as a slow ribbon */}
      {vendors.length > 0 && (
        <section aria-labelledby="vendor-logos-title" className="border-y border-line bg-mist py-14">
          <Container>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <h2 id="vendor-logos-title" className="text-3xl text-night sm:text-4xl">
                {t.home.vendorLogosTitle}
              </h2>
              <Link
                href={href(locale, "/vendors")}
                className="whitespace-nowrap font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]"
              >
                {t.home.vendorLogosCta}
              </Link>
            </div>
          </Container>
          <div className="mt-8">
            <LogoMarquee vendors={vendors.filter((v) => v.logo)} label={t.home.vendorLogosTitle} />
          </div>
        </section>
      )}

      {/* Highlight video, loads only on play */}
      <Section aria-labelledby="home-video">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 id="home-video" className="text-4xl text-night">
              {t.home.videoTitle}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink/85">{t.home.videoBody}</p>
          </div>
          <VideoEmbed
            youtubeId={site.highlightVideo.youtubeId}
            title={site.highlightVideo.title}
            playLabel={fill(t.common.playVideo, { title: site.highlightVideo.title })}
          />
        </div>
      </Section>

      {/* Community numbers on the night sky */}
      <section aria-labelledby="stats-title" className="night-sky on-dark text-white">
        <Container className="py-16">
          <h2 id="stats-title" className="sr-only">
            {t.home.statsTitle}
          </h2>
          <dl className="grid gap-10 sm:grid-cols-3">
            {[
              { value: `${formatNumber(site.stats.instagramFollowers, locale)}+`, label: t.home.stats.instagram },
              { value: `${formatNumber(site.stats.facebookMembers, locale)}+`, label: t.home.stats.facebook },
              { value: String(site.foundedYear), label: t.home.stats.since },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse border-l-2 border-marigold pl-5">
                <dt className="mt-1 max-w-[16rem] text-white/75">{s.label}</dt>
                <dd className="font-display text-5xl text-white sm:text-6xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Past events with real photos */}
      {pastShowcase.length > 0 && (
        <Section aria-labelledby="past-title">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 id="past-title" className="text-4xl text-night sm:text-5xl">
              {t.home.pastTitle}
            </h2>
            <Link
              href={href(locale, "/events#past")}
              className="whitespace-nowrap font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]"
            >
              {t.common.allEvents}
            </Link>
          </div>
          <div className="mt-12">
            <EventGrid>
              {pastShowcase.map((event) => (
                <EventCard key={event.slug} event={event} locale={locale} tone="past" />
              ))}
            </EventGrid>
          </div>
        </Section>
      )}

      {/* Photo mosaic */}
      {mosaic.length >= 3 && (
        <Section tone="mist" aria-labelledby="moments-title">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="moments-title" className="text-4xl text-night sm:text-5xl">
                {t.home.momentsTitle}
              </h2>
              <p className="mt-3 text-lg text-muted">{t.home.momentsBody}</p>
            </div>
            <Link
              href={href(locale, "/gallery")}
              className="whitespace-nowrap font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]"
            >
              {t.common.seeGallery}
            </Link>
          </div>
          <ul className="mt-10 grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] md:grid-cols-4">
            {mosaic.map((photo, i) => (
              <li
                key={photo.src}
                className={`overflow-hidden rounded-2xl bg-white ${i === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                <Image
                  src={photo.src}
                  alt={pick(photo.alt, locale)}
                  width={photo.width}
                  height={photo.height}
                  sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  className="h-full w-full object-cover"
                />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* What we organize */}
      <Section aria-labelledby="what-title">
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
            <h2 className="text-4xl leading-tight sm:text-5xl">{t.home.ctaTitle}</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/85">{t.home.ctaBody}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <ButtonLink href={href(locale, "/vendors/register")}>{t.vendors.joinCta}</ButtonLink>
            <ButtonLink href={href(locale, "/sponsors/become")} variant="ghost-light">
              {t.home.sponsorsCta}
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
