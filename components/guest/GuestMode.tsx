"use client";

import { Fragment, ReactNode } from "react";
import dynamic from "next/dynamic";
import { SignInPrompt } from "@/components/guest/SignInPrompt";
import { useGuest } from "@/hooks/useGuest";

/** Loaded on demand, so signed-in users never download the tour library. */
const GuestTour = dynamic(
  () => import("@/components/guest/GuestTour").then((m) => ({ default: m.GuestTour })),
  { ssr: false },
);

/** Wraps the app with what guests need. Signed-in users only get their screens. */
export function GuestMode({ children }: { children: ReactNode }) {
  const { isGuest, isDemo } = useGuest();

  return (
    <>
      {/* The key remounts the screen on toggle, so it reloads with the other data. */}
      <Fragment key={isDemo ? "demo" : "default"}>{children}</Fragment>
      {isGuest && (
        <>
          <GuestTour />
          <SignInPrompt />
        </>
      )}
    </>
  );
}
