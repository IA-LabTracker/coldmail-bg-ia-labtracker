"use client";

import { useEffect } from "react";
import { driver, DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import { useGuest } from "@/hooks/useGuest";
import { isPhoneNow } from "@/hooks/useIsPhone";
import { findTourTarget, isDemoOn, setTourOpen, toggleDemo } from "@/lib/guest/store";

/** Three steps at most: what the app does, where things are, and made-up data to look around. */
function buildSteps(screen: string, isPhone: boolean): DriveStep[] {
  const canShowDemo = !isDemoOn(screen);

  const steps: DriveStep[] = [
    {
      popover: {
        title: "Welcome to Cold Email Pro",
        description: "It finds leads, emails them, and tracks who replies.",
        nextBtnText: "Start",
        showButtons: ["next", "close"],
      },
    },
    {
      element: () => findTourTarget("menu")!,
      popover: {
        title: "Everything is in this menu",
        description: isPhone
          ? "Replies are in Inbox, your contacts in Leads, and results in Campaigns. The rest is under More."
          : "Find leads in Search & Trigger, read their replies in Inbox, and compare results in Campaigns.",
        side: isPhone ? "top" : "right",
        align: isPhone ? "center" : "start",
      },
    },
  ];

  // Pricing and More have no demo button.
  if (findTourTarget("demo")) {
    steps.push({
      element: () => findTourTarget("demo")!,
      popover: {
        title: canShowDemo ? "See it filled in" : "Made-up data",
        description: canShowDemo
          ? "Every screen has this button. It loads made-up data, so nothing real is shown."
          : "Everything here is made up. Hide it to see the screen as a new account does.",
        side: "bottom",
        align: "end",
        doneBtnText: canShowDemo ? "Show demo data" : "Done",
        onDoneClick: (_element, _step, { driver: tour }) => {
          tour.destroy();
          if (canShowDemo) toggleDemo(screen);
        },
      },
    });
  }

  return steps;
}

/** Quick tour for guests. Opens by itself on the first visit. */
export function GuestTour() {
  const { tourOpen, screen } = useGuest();

  useEffect(() => {
    if (!tourOpen) return;
    let unmounted = false;
    const isPhone = isPhoneNow();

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
      stageRadius: isPhone ? 10 : 6,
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
