import { getDictionary } from "@/i18n/get-dictionary";
import { ButtonLink, Crescent, Section } from "@/components/ui/primitives";

/**
 * Shown for unknown pages. The locale is not available here, so the page
 * offers both languages.
 */
export default function NotFound() {
  const en = getDictionary("en").notFound;
  const fr = getDictionary("fr").notFound;
  return (
    <Section>
      <div className="mx-auto max-w-xl text-center">
        <Crescent className="mx-auto h-20 w-20 text-marigold" />
        <h1 className="mt-6 text-5xl text-night">{en.title}</h1>
        <p className="mt-3 text-lg text-muted">{en.body}</p>
        <p lang="fr-CA" className="mt-6 font-display font-bold tracking-[-0.02em] text-2xl text-night">
          {fr.title}
        </p>
        <p lang="fr-CA" className="mt-1 text-muted">
          {fr.body}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/en">{en.cta}</ButtonLink>
          <ButtonLink href="/fr" variant="secondary" lang="fr-CA">
            {fr.cta}
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}
