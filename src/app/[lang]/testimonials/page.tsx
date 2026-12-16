import type { Metadata } from "next";
import { getDictionary, resolveLocale } from "@/i18n/get-dictionary";
import { testimonials } from "@/content/community";
import { href, pageMetadata } from "@/lib/site-helpers";
import { ButtonLink, EmptyState, PageHeader, Section } from "@/components/ui/primitives";
import { TestimonialList } from "@/components/sections/testimonial-list";

export async function generateMetadata({ params }: PageProps<"/[lang]/testimonials">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata(locale, "/testimonials", t.testimonials.title, t.testimonials.intro);
}

export default async function TestimonialsPage({ params }: PageProps<"/[lang]/testimonials">) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const share = <ButtonLink href={href(locale, "/contact")}>{t.testimonials.shareCta}</ButtonLink>;

  return (
    <>
      <PageHeader title={t.testimonials.title} intro={t.testimonials.intro} />
      <Section>
        {testimonials.length ? (
          <>
            <TestimonialList items={testimonials} locale={locale} />
            <div className="mt-14">{share}</div>
          </>
        ) : (
          <EmptyState action={share}>{t.testimonials.empty}</EmptyState>
        )}
      </Section>
    </>
  );
}
