"use client";

import { useEffect } from "react";
import { driver, DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import { useGuest } from "@/hooks/useGuest";
import { isDemoOn, setTourOpen, toggleDemo } from "@/lib/guest/store";
import { NAV_ITEMS } from "@/lib/navigation";

function buildSteps(screen: string): DriveStep[] {
  const tabs: DriveStep[] = NAV_ITEMS.map(({ href, label, description }) => ({
    element: `[data-tour="${href}"]`,
    popover: { title: label, description, side: "right", align: "center" },
  }));

  const canShowDemo = !isDemoOn(screen);
  const demo: DriveStep = {
    element: '[data-tour="demo"]',
    popover: {
      title: "See it filled in",
      description: "Every tab has this button. It loads made-up data, so nothing real is shown.",
      side: "bottom",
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
    demo,
  ];
}

/** Guided tour of the tabs. Opens by itself on a guest's first visit. */
export function GuestTour() {
  const { tourOpen, screen } = useGuest();

  useEffect(() => {
    if (!tourOpen) return;
    let unmounted = false;

    const tour = driver({
      steps: buildSteps(screen),
      popoverClass: "guest-tour",
      showProgress: true,
      progressText: "{{current}} of {{total}}",
      prevBtnText: "Back",
      nextBtnText: "Next",
      doneBtnText: "Done",
      overlayOpacity: 0.6,
      stagePadding: 0,
      stageRadius: 6,
      disableActiveInteraction: true,
      // Pricing has no demo button, so the last step is left out there.
      skipMissingElement: true,
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onDestroyed: () => {
        if (unmounted) return;
        setTourOpen(false);
        document.querySelector<HTMLElement>('[data-tour="replay"]')?.focus();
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
