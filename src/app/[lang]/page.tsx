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
import { EventCard } from "@/components/events/event-card";
import { NextBazaarBar } from "@/components/sections/next-bazaar-bar";
import { UpcomingRows } from "@/components/events/upcoming-rows";
import { boothTypes, formatCad } from "@/content/floor-plans/booth-types";
import { TestimonialList } from "@/components/sections/testimonial-list";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { VideoEmbed } from "@/components/ui/video-embed";
import { fill } from "@/lib/fill";
import { PinIcon, TicketIcon } from "@/components/ui/icons";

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
  const pastShowcase = [...past].sort((a, b) => Number(!!b.cover) - Number(!!a.cover));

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

  const minPrice = Math.min(...boothTypes.map((b) => b.priceCad));
  const nextHref = next ? href(locale, `/events/${next.slug}`) : href(locale, "/events");

  return (
    <>
      {/* Hero (Ledge): a real photo from our bazaar floor; the statement rests at its base with the next bazaar and its price */}
      <section id="home-hero" className="on-dark relative isolate overflow-hidden bg-midnight text-white">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[65%_30%]"
        />
        <div aria-hidden="true" className="hero-ledge absolute inset-0 -z-10" />
        <Container className="flex min-h-[min(calc(100svh-4.5rem),56rem)] flex-col justify-end pb-8 pt-24 lg:pb-10">
          <h1 className="max-w-[25ch] text-display">{t.home.heroTitle}</h1>
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
            <p className="max-w-xl text-lead text-white/90 lg:col-span-6 xl:col-span-7">{t.home.heroBody}</p>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end xl:col-span-5">
              <ButtonLink href={href(locale, "/vendors/register")}>{t.home.heroVendorCta}</ButtonLink>
              <ButtonLink href={href(locale, "/events")} variant="ghost-light">
                {t.home.heroEventsCta}
              </ButtonLink>
            </div>
          </div>

          {next && (
            <dl className="mt-10 grid gap-x-8 gap-y-3 border-t border-white/25 pt-5 sm:grid-cols-2 lg:grid-cols-[auto_minmax(0,1fr)_auto_auto] lg:items-center lg:pr-20">
              <div>
                <dt className="text-sm text-marigold-soft">{t.home.nextEventShort}</dt>
                <dd className="font-semibold">
                  <Link
                    href={href(locale, `/events/${next.slug}`)}
                    className="underline decoration-marigold decoration-2 underline-offset-4 hover:decoration-white"
                  >
                    {next.date ? formatEventDate(next.date, locale) : pick(next.title, locale)}
                  </Link>
                </dd>
              </div>
              {next.venue && (
                <div className="flex items-center gap-2 text-white/85">
                  <dt className="sr-only">{t.common.venue}</dt>
                  <PinIcon className="h-5 w-5 shrink-0 text-marigold" />
                  <dd>{next.venue.name}</dd>
                </div>
              )}
              {next.freeEntry && (
                <div className="flex items-center gap-2 text-white/85">
                  <dt className="sr-only">{t.common.admission}</dt>
                  <TicketIcon className="h-5 w-5 shrink-0 text-marigold" />
                  <dd>{t.common.freeEntry}</dd>
                </div>
              )}
              <div>
                <dt className="sr-only">{t.common.tablePrice}</dt>
                <dd className="text-title font-bold text-marigold-soft">
                  {fill(t.home.fromPrice, { price: `${formatCad(minPrice, locale)} CAD` })}
                </dd>
              </div>
            </dl>
          )}
        </Container>
      </section>

      {/* The dates, as rows: when, where, and the way to book */}
      <Section aria-labelledby="upcoming-title">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 id="upcoming-title" className="text-section text-night">
            {t.events.upcomingTitle}
          </h2>
          <Link
            href={href(locale, "/events")}
            className="whitespace-nowrap font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]"
          >
            {t.common.allEvents}
          </Link>
        </div>
        {upcoming.length ? (
          <UpcomingRows
            events={upcoming}
            locale={locale}
            labels={{ book: t.events.planBoothCta, view: t.common.viewEvent }}
            className="mt-12"
          />
        ) : (
          <p className="mt-8 text-lead text-muted">{t.events.noUpcoming}</p>
        )}
      </Section>

      {/* Three ways in, as rows: who it is for and the one next step */}
      <Section tone="mist" aria-labelledby="paths-title">
        <h2 id="paths-title" className="max-w-[18ch] text-section text-night">
          {t.home.audiencesTitle}
        </h2>
        <ul className="mt-12 border-t border-line">
          {paths.map((p) => (
            <li key={p.href} className="grid gap-3 border-b border-line py-8 md:grid-cols-12 md:items-baseline md:gap-8">
              <h3 className="text-title text-night md:col-span-3">{p.title}</h3>
              <p className="text-lg text-ink/85 md:col-span-6">{p.body}</p>
              <Link
                href={p.href}
                className="inline-flex min-h-11 items-center font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px] hover:decoration-night md:col-span-3 md:justify-self-end"
              >
                {p.cta}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Vendors who have joined us, as a slow ribbon */}
      {vendors.length > 0 && (
        <section aria-labelledby="vendor-logos-title" className="section-s">
          <Container>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <h2 id="vendor-logos-title" className="text-section text-night">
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
          <div className="mt-10">
            <LogoMarquee vendors={vendors.filter((v) => v.logo)} label={t.home.vendorLogosTitle} />
          </div>
        </section>
      )}

      {/* Past events with real photos, as a rail that runs off the edge */}
      {pastShowcase.length > 0 && (
        <section aria-labelledby="past-title" className="on-dark section-s overflow-x-clip bg-night text-white">
          <Container>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <h2 id="past-title" className="text-section">
                {t.home.pastTitle}
              </h2>
              <Link
                href={href(locale, "/events#past")}
                className="whitespace-nowrap font-semibold underline decoration-marigold decoration-2 underline-offset-[6px]"
              >
                {t.common.allEvents}
              </Link>
            </div>
          </Container>
          <div className="container-desi mt-12">
            <ul className="rail -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-8 overflow-x-auto px-[var(--gutter)] pb-4" tabIndex={0} aria-labelledby="past-title">
              {pastShowcase.map((event) => (
                <li key={event.slug} className="w-[min(78vw,20rem)] shrink-0 snap-start">
                  <EventCard event={event} locale={locale} tone="past" onDark />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* What we organize, with the community in figures beneath the intro */}
      <Section aria-labelledby="what-title">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="what-title" className="text-section text-night">
              {t.home.whatTitle}
            </h2>
            <p className="mt-5 max-w-md text-lead text-muted">{t.home.whatBody}</p>
            <h3 id="stats-title" className="sr-only">
              {t.home.statsTitle}
            </h3>
            <dl className="mt-10 grid grid-cols-3 border-t border-line pt-6" aria-labelledby="stats-title">
              {[
                { value: `${formatNumber(site.stats.instagramFollowers, locale)}+`, label: t.home.stats.instagram },
                { value: `${formatNumber(site.stats.facebookMembers, locale)}+`, label: t.home.stats.facebook },
                { value: String(site.foundedYear), label: t.home.stats.since },
              ].map((stat, i) => (
                <div key={stat.label} className={`flex flex-col-reverse ${i ? "border-l border-line pl-4" : "pr-4"} ${i === 1 ? "pr-4" : ""}`}>
                  <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
                  <dd className="num text-[clamp(1.75rem,2.4vw,2.25rem)] font-bold leading-none tracking-[-0.03em] text-night">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ul className="grid gap-x-10 border-t border-line sm:grid-cols-2 lg:col-span-7">
            {featuredTypes.map((type) => (
              <li key={type} className="flex gap-4 border-b border-line py-6">
                <Crescent className="mt-1 h-5 w-5 shrink-0 text-marigold" />
                <div>
                  <h3 className="text-lg font-semibold text-night">{t.eventTypes[type]}</h3>
                  <p className="mt-1 text-muted">{t.eventTypeBlurbs[type]}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Photo mosaic */}
      {mosaic.length >= 3 && (
        <Section tone="mist" aria-labelledby="moments-title">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 id="moments-title" className="text-section text-night">
                {t.home.momentsTitle}
              </h2>
              <p className="mt-4 text-lead text-muted">{t.home.momentsBody}</p>
            </div>
            <Link
              href={href(locale, "/gallery")}
              className="whitespace-nowrap font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]"
            >
              {t.common.seeGallery}
            </Link>
          </div>
          <ul className="mt-12 grid auto-rows-[11rem] grid-cols-2 gap-4 sm:auto-rows-[15rem] md:grid-cols-4">
            {mosaic.map((photo, i) => (
              <li
                key={photo.src}
                className={`overflow-hidden rounded-[var(--radius-media)] bg-paper ${i === 0 ? "col-span-2 row-span-2" : ""}`}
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

      {/* Testimonials appear once real quotes are added */}
      {testimonials.length > 0 && (
        <Section aria-labelledby="testimonials-title">
          <h2 id="testimonials-title" className="text-section text-night">
            {t.home.testimonialsTitle}
          </h2>
          <div className="mt-12">
            <TestimonialList items={testimonials.slice(0, 3)} locale={locale} />
          </div>
        </Section>
      )}

      {/* Close: the way in, beside a bazaar on video */}
      <section aria-labelledby="close-title" className="on-dark section-s bg-midnight text-white">
        <Container className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 id="close-title" className="text-section">
              {t.home.ctaTitle}
            </h2>
            <p className="mt-5 text-lead text-white/85">{t.home.ctaBody}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={href(locale, "/vendors/register")}>{t.vendors.joinCta}</ButtonLink>
              <ButtonLink href={href(locale, "/sponsors/become")} variant="ghost-light">
                {t.home.sponsorsCta}
              </ButtonLink>
            </div>
          </div>
          <div className="lg:col-span-7">
            <h3 id="home-video" className="sr-only">
              {t.home.videoTitle}
            </h3>
            <VideoEmbed
              youtubeId={site.highlightVideo.youtubeId}
              title={site.highlightVideo.title}
              playLabel={fill(t.common.playVideo, { title: site.highlightVideo.title })}
            />
            <p className="mt-4 text-white/75">{t.home.videoBody}</p>
          </div>
        </Container>
      </section>

      {next && (
        <NextBazaarBar
          afterId="home-hero"
          label={t.home.nextEventShort}
          title={pick(next.title, locale)}
          date={next.date ? formatEventDate(next.date, locale) : ""}
          place={next.venue?.name}
          cta={{ href: next.floorPlan ? `${nextHref}#plan` : href(locale, "/vendors/register"), label: t.home.heroVendorCta }}
        />
      )}
    </>
  );
}
