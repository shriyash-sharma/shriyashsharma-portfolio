import { cn } from "@/lib/utils/cn";

/** Small shared form primitives so all recruiter tools look the same. */

export const FIELD_CLASS =
  "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-[14px] text-[var(--color-foreground)] placeholder:text-[var(--color-muted)] transition-colors focus:border-[var(--color-border-strong)] focus:outline-none";

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-[var(--color-foreground)]">
        {label}
      </label>
      {children}
      {hint ? <p className="text-[12px] text-[var(--color-muted)]">{hint}</p> : null}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors",
              active
                ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
