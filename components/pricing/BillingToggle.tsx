import { cn } from "@/lib/utils";

interface BillingToggleProps {
  isYearly: boolean;
  onToggle: (yearly: boolean) => void;
}

const OPTIONS = [
  { isYearly: false, label: "Monthly" },
  { isYearly: true, label: "Yearly, 20% off" },
];

export function BillingToggle({ isYearly, onToggle }: BillingToggleProps) {
  return (
    <div
      role="group"
      aria-label="Billing"
      className="grid h-12 grid-cols-2 rounded-xl bg-muted p-1 sm:inline-grid lg:h-10"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.isYearly === isYearly}
          onClick={() => onToggle(option.isYearly)}
          className={cn(
            "rounded-lg px-5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            option.isYearly === isYearly
              ? "bg-card shadow-sm dark:bg-input"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
