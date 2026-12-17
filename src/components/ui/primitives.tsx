import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("container-desi", className)} {...props} />;
}

type SectionProps = ComponentProps<"section"> & {
  tone?: "light" | "mist" | "night";
};

export function Section({ tone = "light", className, children, ...props }: SectionProps) {
  return (
    <section
      className={cx(
        "section-m",
        tone === "mist" && "bg-mist",
        tone === "night" && "night-sky on-dark text-white",
        className,
      )}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost-light";

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-marigold text-midnight hover:bg-marigold-hover active:bg-marigold-press",
  secondary: "bg-night text-white hover:bg-midnight",
  "ghost-light": "border border-white/40 text-white hover:bg-white/10",
};

const buttonBase =
  "inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-base font-semibold transition-colors duration-[var(--dur-micro)]";

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={cx(buttonBase, buttonStyles[variant], className)} {...props} />;
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return (
    <button
      className={cx(buttonBase, buttonStyles[variant], "disabled:cursor-not-allowed disabled:opacity-60", className)}
      {...props}
    />
  );
}

/**
 * Top-of-page heading block used by every inner page: the title large on the
 * left, the one line beside it, a marigold rule as the edge into the page.
 */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <header className="border-b-4 border-marigold bg-mist">
      <Container className="grid gap-6 pb-14 pt-16 sm:pt-20 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pb-16">
        <h1 className="text-display-s text-night lg:col-span-7">{title}</h1>
        {(intro || children) && (
          <div className="lg:col-span-5">
            {intro && <p className="text-lead text-ink/85">{intro}</p>}
            {children}
          </div>
        )}
      </Container>
    </header>
  );
}

/** Empty states point people to the next useful action. */
export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-mist px-6 py-10 text-center">
      <p className="mx-auto max-w-xl text-lg text-muted">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Crescent({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="currentColor">
      <path d="M62 8a44 44 0 1 0 30 76A36 36 0 1 1 62 8Z" />
    </svg>
  );
}

/**
 * Defines the arch clip path once per page. Any element with the `arch`
 * class is cut to a Mughal-style pointed arch.
 */
export function ArchClipDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
      <defs>
        <clipPath id="arch-clip" clipPathUnits="objectBoundingBox">
          <path d="M0,1 L0,0.34 C0,0.17 0.22,0.1 0.42,0.05 C0.47,0.035 0.49,0.02 0.5,0 C0.51,0.02 0.53,0.035 0.58,0.05 C0.78,0.1 1,0.17 1,0.34 L1,1 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}
