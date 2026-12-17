import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { getEvents } from "@/content/events";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/site-helpers";
import { EmptyState, PageHeader, Section } from "@/components/ui/primitives";
import { EventCard, EventGrid } from "@/components/events/event-card";
import { UpcomingRows } from "@/components/events/upcoming-rows";
import { FacebookIcon, InstagramIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/[lang]/events">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/events", t.events.title, t.events.intro);
}

export default async function EventsPage({ params }: PageProps<"/[lang]/events">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const { upcoming, past } = await getEvents();

  return (
    <>
      <PageHeader title={t.events.title} intro={t.events.intro}>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <a href={site.social.instagram} className="inline-flex min-h-11 items-center gap-2 font-semibold text-night underline decoration-marigold decoration-2 underline-offset-4">
            <InstagramIcon />
            {t.common.followInstagram}
          </a>
          <a href={site.social.facebookGroup} className="inline-flex min-h-11 items-center gap-2 font-semibold text-night underline decoration-marigold decoration-2 underline-offset-4">
            <FacebookIcon />
            {t.common.joinFacebook}
          </a>
        </div>
      </PageHeader>

      <Section aria-labelledby="upcoming-title" id="upcoming">
        <h2 id="upcoming-title" className="text-section text-night">
          {t.events.upcomingTitle}
        </h2>
        <div className="mt-12">
          {upcoming.length ? (
            <UpcomingRows events={upcoming} locale={locale} labels={{ book: t.events.planBoothCta, view: t.common.viewEvent }} />
          ) : (
            <EmptyState>{t.events.noUpcoming}</EmptyState>
          )}
        </div>
      </Section>

      <Section tone="mist" aria-labelledby="past-title" id="past">
        <h2 id="past-title" className="text-section text-night">
          {t.events.pastTitle}
        </h2>
        <div className="mt-12">
          {past.length ? (
            <EventGrid>
              {past.map((event) => (
                <EventCard key={event.slug} event={event} locale={locale} tone="past" />
              ))}
            </EventGrid>
          ) : (
            <EmptyState>{t.events.noPast}</EmptyState>
          )}
        </div>
      </Section>
    </>
  );
}
