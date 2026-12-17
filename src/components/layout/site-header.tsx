"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { cx } from "@/components/ui/primitives";

export type NavItem = { href: string; label: string };

type Props = {
  logo: ReactNode;
  homeHref: string;
  items: NavItem[];
  cta: NavItem;
  labels: { primary: string; menu: string; close: string; language: string };
  /** The other language: its label and the same page in that language. */
  switchLocale: { label: string; lang: string; from: string; to: string };
};

export function SiteHeader({ logo, homeHref, items, cta, labels, switchLocale }: Props) {
  const pathname = usePathname();
  // The menu is tied to the page it was opened on, so it closes itself after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu with Escape and return focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const switchHref = pathname.replace(new RegExp(`^/${switchLocale.from}(?=/|$)`), `/${switchLocale.to}`);

  const languageLink = (
    <Link
      href={switchHref}
      hrefLang={switchLocale.lang}
      lang={switchLocale.lang}
      className="inline-flex min-h-11 items-center rounded-full px-3 text-[0.9375rem] font-semibold text-night underline-offset-4 hover:underline"
    >
      {switchLocale.label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="container-desi flex h-18 items-center justify-between gap-6">
        <Link href={homeHref} className="shrink-0 rounded-md" aria-label="Desi Vendors">
          {logo}
        </Link>

        <nav aria-label={labels.primary} className="mr-auto hidden lg:block">
          <ul className="flex items-center gap-1 pl-4">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cx(
                    "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 text-[0.9375rem] transition-colors duration-[var(--dur-micro)]",
                    isActive(item.href) ? "bg-mist font-semibold text-night" : "text-ink/80 hover:bg-mist hover:text-night",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {languageLink}
          <Link
            href={cta.href}
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-marigold px-5 font-semibold text-midnight transition-colors hover:bg-marigold-hover active:bg-marigold-press"
          >
            {cta.label}
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-night lg:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(!open)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          <span className="sr-only">{open ? labels.close : labels.menu}</span>
        </button>
      </div>

      <div id={menuId} hidden={!open} className="border-t border-line bg-paper lg:hidden">
        <nav aria-label={labels.primary} className="container-desi py-4">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cx(
                    "block rounded-lg px-3 py-3 text-lg",
                    isActive(item.href) ? "bg-mist font-semibold text-night" : "text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
            {languageLink}
            <Link
              href={cta.href}
              className="inline-flex min-h-12 items-center rounded-full bg-marigold px-5 font-semibold text-midnight"
            >
              {cta.label}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
