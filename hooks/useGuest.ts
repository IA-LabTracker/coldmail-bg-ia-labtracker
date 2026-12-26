"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  INITIAL_GUEST_STATE,
  getGuestState,
  screenFromPath,
  screenHasDemo,
  subscribeToGuestState,
} from "@/lib/guest/store";

/** Guest-mode state for the current screen. */
export function useGuest() {
  const state = useSyncExternalStore(
    subscribeToGuestState,
    getGuestState,
    () => INITIAL_GUEST_STATE,
  );
  const screen = screenFromPath(usePathname());

  return {
    ...state,
    screen,
    hasDemo: screenHasDemo(screen),
    isDemo: state.isGuest && state.demoScreens.includes(screen),
  };
}
