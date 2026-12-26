"use client";

import { useGuest } from "@/hooks/useGuest";
import { toggleDemo } from "@/lib/guest/store";
import { cn } from "@/lib/utils";

/** Hides the made-up data again. While it is off, `GuestBar` has the button to show it. */
export function DemoToggle({ className }: { className?: string }) {
  const { screen, isDemo } = useGuest();

  if (!isDemo) return null;

  return (
    <button
      type="button"
      data-tour="demo"
      onClick={() => toggleDemo(screen)}
      className={cn(
        "flex h-11 items-center rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:h-9",
        className,
      )}
    >
      Hide demo data
    </button>
  );
}
