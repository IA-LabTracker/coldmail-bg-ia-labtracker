"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useGuest } from "@/hooks/useGuest";
import {
  findTourTarget,
  openTourOnFirstVisit,
  takeDemoButtonFocus,
  toggleDemo,
} from "@/lib/guest/store";
import { NAV_ITEMS } from "@/lib/navigation";

/** Guests have no data of their own, so an empty screen says what it is for and offers some. */
export function GuestBar() {
  const { screen, hasDemo, isDemo } = useGuest();
  const description = NAV_ITEMS.find((item) => item.href === `/${screen}`)?.description;

  useEffect(() => {
    openTourOnFirstVisit();
    if (takeDemoButtonFocus()) findTourTarget("demo")?.focus();
  }, []);

  if (!hasDemo || isDemo) return null;

  return (
    <div className="px-5 pb-4 pt-2 lg:px-10 lg:pb-0 lg:pt-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 rounded-2xl bg-highlight p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          {description && <span className="font-semibold">{description} </span>}
          You&apos;re exploring without an account, so it&apos;s empty.
        </p>
        <Button data-tour="demo" size="sm" className="shrink-0" onClick={() => toggleDemo(screen)}>
          Show demo data
        </Button>
      </div>
    </div>
  );
}
