interface SelectionBarProps {
  /** For example "3 leads selected". */
  label: string;
  children: React.ReactNode;
}

/** Actions for the selected rows. Goes in a `sticky bottom-3` wrapper after the list. */
export function SelectionBar({ label, children }: SelectionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-border bg-popover py-3 pl-4 pr-3 shadow-xl">
      <p aria-live="polite" className="text-sm font-semibold">
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
