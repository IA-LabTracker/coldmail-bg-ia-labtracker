import { cn } from "@/lib/utils";

interface FilterChip<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface FilterChipsProps<T extends string> {
  /** Says what is being filtered, for screen readers. */
  label: string;
  options: readonly FilterChip<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** One choice out of a few. On phones the row scrolls sideways, up to the edges of the screen. */
export function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: FilterChipsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex gap-2 max-lg:-mx-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:py-0.5 max-lg:[scrollbar-width:none] lg:flex-wrap [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors lg:h-8 lg:px-3 lg:text-[13px]",
              isActive ? "bg-foreground text-background" : "bg-muted hover:bg-muted/70",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={isActive ? "opacity-70" : "text-muted-foreground"}>
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
