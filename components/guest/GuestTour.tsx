"use client";

import { useEffect } from "react";
import { driver, DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import { useGuest } from "@/hooks/useGuest";
import { findTourTarget, isDemoOn, setTourOpen, toggleDemo } from "@/lib/guest/store";
import { MAIN_NAV, NAV_ITEMS } from "@/lib/navigation";

/** Below `lg` the tour follows the tab bar, where these are all under one tab. */
const MORE_TAB = {
  href: "/more",
  label: "More",
  description:
    "LinkedIn, schedules, templates and lead search, plus your mailboxes, imports and settings.",
};

function buildSteps(screen: string, isPhone: boolean): DriveStep[] {
  const items = isPhone ? [...MAIN_NAV, MORE_TAB] : NAV_ITEMS;
  const tabs: DriveStep[] = items.map(({ href, label, description }) => ({
    element: () => findTourTarget(href)!,
    popover: {
      title: label,
      description,
      side: isPhone ? "top" : "right",
      align: "center",
    },
  }));

  const canShowDemo = !isDemoOn(screen);
  const demo: DriveStep = {
    element: () => findTourTarget("demo")!,
    popover: {
      title: canShowDemo ? "See it filled in" : "Made-up data",
      description: canShowDemo
        ? "Every screen has this button. It loads made-up data, so nothing real is shown."
        : "Everything here is made up. Hide it to see the screen as a new account does.",
      side: isPhone || canShowDemo ? "bottom" : "right",
      align: "end",
      doneBtnText: canShowDemo ? "Show demo data" : "Done",
      onDoneClick: (_element, _step, { driver: tour }) => {
        tour.destroy();
        if (canShowDemo) toggleDemo(screen);
      },
    },
  };

  return [
    {
      popover: {
        title: "Welcome to Cold Email Pro",
        description:
          "It finds leads, emails them, and tracks who replies. Here is what each tab does.",
        nextBtnText: "Start",
        showButtons: ["next", "close"],
      },
    },
    ...tabs,
    // Pricing and More have no demo button.
    ...(findTourTarget("demo") ? [demo] : []),
  ];
}

/** Guided tour of the tabs. Opens by itself on a guest's first visit. */
export function GuestTour() {
  const { tourOpen, screen } = useGuest();

  useEffect(() => {
    if (!tourOpen) return;
    let unmounted = false;
    const isPhone = !window.matchMedia("(min-width: 1024px)").matches;

    const tour = driver({
      steps: buildSteps(screen, isPhone),
      popoverClass: "guest-tour",
      showProgress: true,
      progressText: "{{current}} of {{total}}",
      prevBtnText: "Back",
      nextBtnText: "Next",
      doneBtnText: "Done",
      overlayOpacity: 0.6,
      stagePadding: 0,
      stageRadius: 10,
      disableActiveInteraction: true,
      // The bubble moves between steps, so a second tap on "Next" may land beside it.
      overlayClickBehavior: isPhone ? "none" : "close",
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onDestroyed: () => {
        if (unmounted) return;
        setTourOpen(false);
        findTourTarget("replay")?.focus();
      },
    });
    tour.drive();

    return () => {
      unmounted = true;
      tour.destroy();
    };
  }, [tourOpen, screen]);

  return null;
}
