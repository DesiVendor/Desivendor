import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { vendors } from "@/content/community";
import { href, pageMetadata } from "@/lib/site-helpers";
import { ButtonLink, EmptyState, PageHeader, Section } from "@/components/ui/primitives";
import { VendorList } from "@/components/sections/community-lists";
import { CheckIcon } from "@/components/ui/icons";
import { VideoEmbed } from "@/components/ui/video-embed";
import { site } from "@/content/site";
import { fill } from "@/lib/fill";

export async function generateMetadata({ params }: PageProps<"/[lang]/vendors">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/vendors", t.vendors.title, t.vendors.intro);
}

export default async function VendorsPage({ params }: PageProps<"/[lang]/vendors">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader title={t.vendors.title} intro={t.vendors.intro} />

      <Section>
        {vendors.length ? <VendorList vendors={vendors} locale={locale} /> : <EmptyState>{t.vendors.empty}</EmptyState>}
      </Section>

      <Section tone="mist" aria-labelledby="vendor-video">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 id="vendor-video" className="text-4xl text-night">
              {t.vendors.videoTitle}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink/85">{t.vendors.videoBody}</p>
          </div>
          <VideoEmbed
            youtubeId={site.highlightVideo.youtubeId}
            title={site.highlightVideo.title}
            playLabel={fill(t.common.playVideo, { title: site.highlightVideo.title })}
          />
        </div>
      </Section>

      <Section tone="night" aria-labelledby="join">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="join" className="text-4xl leading-tight sm:text-5xl">
              {t.vendors.joinTitle}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-white/85">{t.vendors.joinBody}</p>
            <ButtonLink href={href(locale, "/vendors/register")} className="mt-8">
              {t.vendors.joinCta}
            </ButtonLink>
          </div>
          <div>
            <h3 className="font-sans text-xl font-semibold text-marigold-soft">{t.vendors.whyTitle}</h3>
            <ul className="mt-5 space-y-4">
              {t.vendors.why.map((reason) => (
                <li key={reason} className="flex gap-3 text-lg">
                  <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-marigold" />
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}
