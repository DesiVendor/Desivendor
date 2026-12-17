import { pick, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import type { Testimonial } from "@/content/types";

export function TestimonialList({ items, locale }: { items: Testimonial[]; locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <ul className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <li key={i}>
          <figure className="flex h-full flex-col border-l-4 border-marigold pl-6">
            <blockquote className="flex-1 font-display font-bold tracking-[-0.02em] text-2xl leading-snug text-night">
              <p>“{pick(item.quote, locale)}”</p>
            </blockquote>
            <figcaption className="mt-5">
              <span className="block font-semibold text-ink">{item.name}</span>
              <span className="text-muted">
                {t.testimonials.roles[item.role]}
                {item.detail ? `, ${item.detail}` : ""}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
