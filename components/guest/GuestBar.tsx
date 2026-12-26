"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGuest } from "@/hooks/useGuest";
import {
  openTourOnFirstVisit,
  setTourOpen,
  signInHref,
  takeDemoButtonFocus,
  toggleDemo,
} from "@/lib/guest/store";
import { NAV_ITEMS } from "@/lib/navigation";

const DEFAULT_DESCRIPTION = "You're exploring as a guest.";

/** Sits above every screen for guests: what the tab is for, demo data, tour and sign-in. */
export function GuestBar() {
  const pathname = usePathname();
  const { screen, hasDemo, isDemo } = useGuest();
  const demoButtonRef = useRef<HTMLButtonElement>(null);
  const description = NAV_ITEMS.find((item) => item.href === `/${screen}`)?.description;

  useEffect(() => {
    openTourOnFirstVisit();
    if (takeDemoButtonFocus()) demoButtonRef.current?.focus();
  }, []);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-card px-4 py-2.5 sm:px-6 lg:px-8">
      <p className="flex-1 sm:min-w-[12rem] text-sm text-muted-foreground">
        {isDemo ? "Showing made-up data. " : ""}
        {description ?? DEFAULT_DESCRIPTION}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {hasDemo && (
          <Button
            ref={demoButtonRef}
            data-tour="demo"
            size="sm"
            variant={isDemo ? "outline" : "default"}
            onClick={() => toggleDemo(screen)}
          >
            {isDemo ? <EyeOff className="mr-1.5 h-4 w-4" /> : <Eye className="mr-1.5 h-4 w-4" />}
            {isDemo ? "Hide demo data" : "Show demo data"}
          </Button>
        )}
        <Button data-tour="replay" size="sm" variant="ghost" onClick={() => setTourOpen(true)}>
          <CircleHelp className="mr-1.5 h-4 w-4" />
          Quick tour
        </Button>
        <Button size="sm" variant="outline" asChild>
          <Link href={signInHref(pathname)}>Sign in</Link>
        </Button>
      </div>
    </div>
  );
}
