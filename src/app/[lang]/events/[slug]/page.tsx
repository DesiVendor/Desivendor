import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pick } from "@/i18n/config";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { allEvents, getEventBySlug, getEventStatus, getEvents } from "@/content/events";
import { getSponsors, getVendors, sponsorSlugs } from "@/content/community";
import { formatEventDate, formatTime, href, mapsUrl, pageMetadata } from "@/lib/site-helpers";
import { eventJsonLd, JsonLd } from "@/lib/json-ld";
import { ButtonLink, Container, Crescent, EmptyState, Section } from "@/components/ui/primitives";
import { EventArch } from "@/components/events/event-card";
import { SponsorWall, VendorList } from "@/components/sections/community-lists";
import { PhotoGallery } from "@/components/sections/photo-gallery";
import { CalendarIcon, PinIcon, TicketIcon } from "@/components/ui/icons";
import { BoothPlannerSection } from "@/components/booth-planner/booth-planner-section";
import { VideoEmbed } from "@/components/ui/video-embed";
import { EventSwitcher } from "@/components/events/event-switcher";
import { fill } from "@/lib/fill";
import { boothTypes } from "@/content/floor-plans/booth-types";
import { floorPlans } from "@/content/floor-plans";
import { getEventOptions } from "@/lib/event-options";

type Props = PageProps<"/[lang]/events/[slug]">;

export function generateStaticParams() {
  return allEvents.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) return {};
  return pageMetadata(
    locale,
    `/events/${slug}`,
    pick(event.title, locale),
    pick(event.summary, locale),
    event.poster?.src ?? event.photos?.[0]?.src,
  );
}

export default async function EventPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();

  const t = getDictionary(locale);
  const status = await getEventStatus(event);
  const vendors = getVendors(event.vendors ?? []);
  const sponsors = getSponsors(event.sponsors ?? sponsorSlugs);
  const description = event.description ? pick(event.description, locale) : [pick(event.summary, locale)];
  const highlights = event.highlights ? pick(event.highlights, locale) : [];
  const venueQuery = event.venue ? [event.venue.name, event.venue.address, event.venue.city].filter(Boolean).join(", ") : "";
  const jsonLd = eventJsonLd(event, locale);
  const canRegister = status === "upcoming" && event.registrationOpen !== false;
  const plan = event.floorPlan ? floorPlans[event.floorPlan] : null;
  const foodPlan = event.foodPlan ? floorPlans[event.foodPlan] : null;
  const eventOptions = canRegister ? await getEventOptions(locale) : [];

  // Upcoming events that vendors can book with the planner, for the switcher at the top
  const bookable = canRegister && plan ? (await getEvents()).upcoming.filter((e) => e.floorPlan && e.registrationOpen !== false) : [];

  return (
    <>
      <EventSwitcher events={bookable} currentSlug={event.slug} locale={locale} label={t.planner.eventSwitch} />
      {/* Stage: the poster in its arch beside the facts a visitor needs, and the way to take part */}
      <header className="bg-paper">
        <Container className="grid gap-12 pb-16 pt-10 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-16 lg:pt-10">
          <figure className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-[28rem] lg:pr-6">
            <div className="relative">
              <div className="arch absolute -inset-2 bg-marigold" aria-hidden="true" />
              <EventArch
                event={event}
                locale={locale}
                tone={status}
                className="relative bg-midnight"
                sizes="(min-width: 1024px) 34vw, 384px"
              />
            </div>
            {event.cover?.credit && <figcaption className="mt-3 text-center text-sm text-muted">{event.cover.credit}</figcaption>}
          </figure>

          <div className="lg:col-span-7">
            <Link
              href={href(locale, "/events")}
              className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-night underline decoration-marigold decoration-2 underline-offset-4"
            >
              {t.common.backToEvents}
            </Link>
            <h1 className="mt-3 max-w-[24ch] text-display-s text-night">{pick(event.title, locale)}</h1>

            <dl className="mt-6 border-t border-line text-lg">
              <div className="flex items-start gap-4 border-b border-line py-3">
                <dt>
                  <CalendarIcon className="mt-0.5 h-6 w-6 text-marigold-text" />
                  <span className="sr-only">{t.common.date}</span>
                </dt>
                <dd>
                  <span className="block font-semibold text-night">
                    {event.date ? formatEventDate(event.date, locale) : t.common.dateTba}
                  </span>
                  {event.startTime && (
                    <span className="block text-muted">
                      {event.endTime
                        ? fill(t.common.timeRange, { from: formatTime(event.startTime, locale), to: formatTime(event.endTime, locale) })
                        : formatTime(event.startTime, locale)}
                    </span>
                  )}
                </dd>
              </div>
              {event.venue && (
                <div className="flex items-start gap-4 border-b border-line py-3">
                  <dt>
                    <PinIcon className="mt-0.5 h-6 w-6 text-marigold-text" />
                    <span className="sr-only">{t.common.venue}</span>
                  </dt>
                  <dd>
                    <span className="block font-semibold text-night">{event.venue.name}</span>
                    <span className="block text-muted">
                      {event.venue.address ? `${event.venue.address}, ` : ""}
                      {event.venue.city}
                    </span>
                    <a
                      href={mapsUrl(venueQuery)}
                      className="mt-1 inline-flex min-h-11 items-center text-base font-semibold text-night underline decoration-marigold decoration-2 underline-offset-4"
                    >
                      {t.common.addToMaps}
                    </a>
                  </dd>
                </div>
              )}
              {event.freeEntry && (
                <div className="flex items-start gap-4 border-b border-line py-3">
                  <dt>
                    <TicketIcon className="mt-0.5 h-6 w-6 text-marigold-text" />
                    <span className="sr-only">{t.common.admission}</span>
                  </dt>
                  <dd className="font-semibold text-night">{t.common.freeEntry}</dd>
                </div>
              )}
            </dl>

            {status === "upcoming" && (
              <section className="mt-6" aria-labelledby="participate">
                <h2 id="participate" className="text-title text-night">
                  {t.events.participateTitle}
                </h2>
                <p className="mt-2 text-muted">{t.events.participateBody}</p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <ButtonLink href={canRegister ? (plan ? "#plan" : "#register") : `${href(locale, "/vendors/register")}?event=${event.slug}`}>
                    {plan && canRegister ? t.events.planBoothCta : t.events.participateCta}
                  </ButtonLink>
                  <Link
                    href={`${href(locale, "/sponsors/become")}?event=${event.slug}`}
                    className="inline-flex min-h-12 items-center px-2 font-semibold text-night underline decoration-marigold decoration-2 underline-offset-[6px]"
                  >
                    {t.events.sponsorCta}
                  </Link>
                </div>
              </section>
            )}
          </div>
        </Container>
      </header>

      {(description.length > 0 || highlights.length > 0) && (
        <Section tone="mist">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="prose-desi text-ink/90 lg:col-span-7">
              {description.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {highlights.length > 0 && (
              <div className="lg:col-span-5">
                <h2 className="text-section text-night">{t.events.highlights}</h2>
                <ul className="mt-6 border-t border-line">
                  {highlights.map((h) => (
                    <li key={h} className="flex gap-4 border-b border-line py-4">
                      <Crescent className="mt-1 h-5 w-5 shrink-0 text-marigold" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      {canRegister && (
        <BoothPlannerSection
          locale={locale}
          eventSlug={event.slug}
          plan={plan}
          foodPlan={foodPlan}
          boothTypes={boothTypes}
          bookings={event.bookings ?? {}}
          eventTitle={pick(event.title, locale)}
          plannerLabels={t.planner}
          formLabels={t.form}
          events={eventOptions}
          headings={{
            planner: t.planner.title,
            plannerIntro: t.planner.intro,
            disclaimer: plan
              ? fill(t.planner.disclaimer, { event: event.date ? formatEventDate(event.date, locale) : pick(event.title, locale), venue: plan.venue })
              : "",
            form: t.register.title,
            formIntro: t.register.intro,
          }}
        />
      )}

      {event.poster && event.photos?.length ? (
        <Section tone="mist">
          <Image
            src={event.poster.src}
            alt={pick(event.poster.alt, locale)}
            width={event.poster.width}
            height={event.poster.height}
            className="mx-auto max-h-[80vh] w-auto rounded-xl"
          />
        </Section>
      ) : null}

      {event.video && (
        <Section aria-labelledby="event-video">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div>
              <h2 id="event-video" className="text-section text-night">
                {t.events.videoTitle}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink/85">{t.events.videoBody}</p>
            </div>
            <VideoEmbed
              youtubeId={event.video.youtubeId}
              title={event.video.title}
              playLabel={fill(t.common.playVideo, { title: event.video.title })}
            />
          </div>
        </Section>
      )}

      {status === "past" && (event.photos?.length || !event.video) && (
        <Section tone="mist" aria-labelledby="photos">
          <h2 id="photos" className="text-section text-night">
            {t.events.galleryTitle}
          </h2>
          <div className="mt-8">
            {event.photos?.length ? (
              <PhotoGallery
                photos={event.photos.map((p) => ({ src: p.src, width: p.width, height: p.height, alt: pick(p.alt, locale) }))}
                labels={{ open: t.gallery.openPhoto, close: t.gallery.closePhoto, previous: t.gallery.previous, next: t.gallery.next }}
              />
            ) : (
              <EmptyState>{t.common.photosSoon}</EmptyState>
            )}
          </div>
        </Section>
      )}

      {vendors.length > 0 && (
        <Section aria-labelledby="event-vendors">
          <h2 id="event-vendors" className="text-section text-night">
            {t.events.vendorsAtEvent}
          </h2>
          <div className="mt-8">
            <VendorList vendors={vendors} locale={locale} />
          </div>
        </Section>
      )}

      {sponsors.length > 0 && (
        <Section tone="mist" aria-labelledby="event-sponsors">
          <h2 id="event-sponsors" className="text-section text-night">
            {t.events.sponsorsOfEvent}
          </h2>
          <div className="mt-8">
            <SponsorWall sponsors={sponsors} />
          </div>
        </Section>
      )}

      {jsonLd && <JsonLd data={jsonLd} />}
    </>
  );
}
