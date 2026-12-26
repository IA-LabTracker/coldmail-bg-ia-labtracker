"use client";

import { useSyncExternalStore } from "react";

/**
 * Phones only. Tablets and computers keep the original layout, even in a narrow window.
 * The device sizes match a phone held sideways, and don't change when its keyboard opens.
 * `tailwind.config.ts` (the `phone:` variant) and `app/globals.css` repeat this query.
 */
const QUERY = "(max-width: 599px), (max-device-width: 500px), (max-device-height: 500px)";

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Only for effects and event handlers. While rendering, use `useIsPhone`. */
export function isPhoneNow(): boolean {
  return window.matchMedia(QUERY).matches;
}

/** False on the server and until the page wakes up. See `ByDevice`. */
export function useIsPhone(): boolean {
  return useSyncExternalStore(subscribe, isPhoneNow, () => false);
}
