import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

type SectionProps = ComponentProps<"section"> & {
  tone?: "light" | "mist" | "night";
};

export function Section({ tone = "light", className, children, ...props }: SectionProps) {
  return (
    <section
      className={cx(
        "py-16 sm:py-24",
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
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition-colors";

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

/** Top-of-page heading block used by every inner page. */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <header className="night-sky on-dark relative overflow-hidden text-white">
      <Container className="relative py-16 sm:py-20">
        <h1 className="max-w-3xl text-4xl leading-tight sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{intro}</p>}
        {children}
      </Container>
      <Crescent className="pointer-events-none absolute -right-10 -top-6 h-56 w-56 text-marigold/25 sm:right-10 sm:h-72 sm:w-72" />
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
