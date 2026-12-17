import type { ComponentProps, ReactNode } from "react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { FieldError } from "@/lib/forms/options";
import { cx } from "@/components/ui/primitives";

export type FormLabels = Dictionary["form"];

type FieldProps = {
  name: string;
  label: string;
  labels: FormLabels;
  required?: boolean;
  hint?: string;
  error?: FieldError;
  className?: string;
};

const control =
  "mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 focus:border-night focus:outline-none focus:ring-2 focus:ring-marigold";

function describedBy(name: string, hint?: string, error?: FieldError) {
  return [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;
}

function FieldShell({ name, label, labels, required, hint, error, className, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="block font-semibold text-night">
        {label}{" "}
        <span className="font-normal text-muted">({required ? labels.required : labels.optional})</span>
      </label>
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-2 text-sm font-semibold text-rani">
          {labels.errors[error]}
        </p>
      )}
    </div>
  );
}

export function TextField({
  name,
  label,
  labels,
  required,
  hint,
  error,
  className,
  defaultValue,
  multiline,
  ...input
}: FieldProps & { defaultValue?: string; multiline?: boolean } & Omit<ComponentProps<"input">, "name" | "defaultValue">) {
  const shared = {
    id: name,
    name,
    required,
    defaultValue,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(name, hint, error),
    className: cx(control, error ? "border-rani" : "border-field"),
  };
  return (
    <FieldShell {...{ name, label, labels, required, hint, error, className }}>
      {multiline ? <textarea rows={5} {...shared} /> : <input type="text" {...shared} {...input} />}
    </FieldShell>
  );
}

export function SelectField({
  name,
  label,
  labels,
  required,
  hint,
  error,
  className,
  placeholder,
  options,
  defaultValue,
}: FieldProps & { placeholder: string; options: { value: string; label: string }[]; defaultValue?: string }) {
  return (
    <FieldShell {...{ name, label, labels, required, hint, error, className }}>
      <select
        id={name}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(name, hint, error)}
        className={cx(control, "appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10", error ? "border-rani" : "border-field")}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2316224a' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

/** Multi-select as a list of checkboxes: easier on mobile and with screen readers than <select multiple>. */
export function CheckboxGroup({
  name,
  legend,
  hint,
  options,
  defaultValue = [],
  empty,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: { value: string; label: string; detail?: string }[];
  defaultValue?: string[];
  empty: string;
}) {
  return (
    <fieldset aria-describedby={hint ? `${name}-hint` : undefined}>
      <legend className="font-semibold text-night">{legend}</legend>
      {hint && options.length > 0 && (
        <p id={`${name}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {options.length === 0 ? (
        <p className="mt-2 rounded-xl bg-mist px-4 py-3 text-muted">{empty}</p>
      ) : (
        <div className="mt-3 space-y-3">
          {options.map((o) => (
            <label
              key={o.value}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-field px-4 py-3 has-[:checked]:border-night has-[:checked]:bg-mist"
            >
              <input
                type="checkbox"
                name={name}
                value={o.value}
                defaultChecked={defaultValue.includes(o.value)}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-night)]"
              />
              <span>
                <span className="block font-semibold text-ink">{o.label}</span>
                {o.detail && <span className="block text-sm text-muted">{o.detail}</span>}
              </span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

export function ConsentField({ labels, error, defaultChecked }: { labels: FormLabels; error?: FieldError; defaultChecked?: boolean }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="consent"
          required
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "consent-error" : undefined}
          className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-night)]"
        />
        <span className="text-ink">{labels.consent}</span>
      </label>
      {error && (
        <p id="consent-error" className="mt-2 text-sm font-semibold text-rani">
          {labels.errors[error]}
        </p>
      )}
    </div>
  );
}

/** Hidden from people and assistive tech; bots tend to fill it in. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Company website
        <input type="text" name="company_site" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
