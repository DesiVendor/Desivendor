import type { Metadata } from "next";
import Link from "next/link";
import { pick } from "@/i18n/config";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { allEvents } from "@/content/events";
import { site } from "@/content/site";
import { moments } from "@/content/moments";
import { href, pageMetadata } from "@/lib/site-helpers";
import { EmptyState, PageHeader, Section } from "@/components/ui/primitives";
import { PhotoGallery } from "@/components/sections/photo-gallery";
import { InstagramIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/gallery", t.gallery.title, t.gallery.intro);
}

export default async function GalleryPage({ params }: PageProps<"/[lang]/gallery">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const withPhotos = allEvents
    .filter((e) => e.photos?.length)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const labels = { open: t.gallery.openPhoto, close: t.gallery.closePhoto, previous: t.gallery.previous, next: t.gallery.next };

  return (
    <>
      <PageHeader title={t.gallery.title} intro={t.gallery.intro} />
      {withPhotos.length === 0 && moments.length === 0 ? (
        <Section>
          <EmptyState
            action={
              <a href={site.social.instagram} className="inline-flex items-center gap-2 font-semibold text-night underline underline-offset-4">
                <InstagramIcon />
                {t.common.followInstagram}
              </a>
            }
          >
            {t.gallery.empty}
          </EmptyState>
        </Section>
      ) : (
        withPhotos.map((event, i) => (
          <Section key={event.slug} tone={i % 2 ? "mist" : "light"} aria-labelledby={`g-${event.slug}`}>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 id={`g-${event.slug}`} className="text-3xl text-night sm:text-4xl">
                <Link href={href(locale, `/events/${event.slug}`)} className="hover:underline">
                  {pick(event.title, locale)}
                </Link>
              </h2>
              <p className="text-muted">{t.gallery.photoCount(event.photos!.length)}</p>
            </div>
            <div className="mt-8">
              <PhotoGallery
                labels={labels}
                photos={event.photos!.map((p) => ({ src: p.src, width: p.width, height: p.height, alt: pick(p.alt, locale) }))}
              />
            </div>
          </Section>
        ))
      )}
      {moments.length > 0 && (
        <Section tone={withPhotos.length % 2 ? "mist" : "light"} aria-labelledby="g-moments">
          <h2 id="g-moments" className="text-3xl text-night sm:text-4xl">
            {t.home.momentsTitle}
          </h2>
          <div className="mt-8">
            <PhotoGallery
              labels={labels}
              photos={moments.map((p) => ({ src: p.src, width: p.width, height: p.height, alt: pick(p.alt, locale) }))}
            />
          </div>
        </Section>
      )}
    </>
  );
}
