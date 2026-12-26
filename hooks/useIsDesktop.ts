"use client";

import { useSyncExternalStore } from "react";

/** The `lg` breakpoint, where the sidebar replaces the tab bar. */
const QUERY = "(min-width: 1024px)";

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** For the few cases CSS can't handle, such as a dialog that only exists on phones. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
}
