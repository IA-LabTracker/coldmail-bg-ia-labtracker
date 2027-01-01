import type { User } from "@supabase/supabase-js";
import { readStorage, writeStorage } from "@/lib/storage";

/**
 * Guest mode: visitors without a session can open every screen. Their reads are
 * answered in the browser (see `lib/guest/client.ts`) and never reach Supabase or N8N.
 *
 * This lives outside React because `lib/supabase.ts` has to read it too.
 */

export const GUEST_USER_ID = "guest";

/** Stand-in for `user` so screens that wait for one can render. It grants no access. */
export const GUEST_USER: User = {
  id: GUEST_USER_ID,
  email: "guest@example.com",
  app_metadata: {},
  user_metadata: {},
  aud: "guest",
  created_at: "",
};

/** Screens with nothing to populate, so they get no demo data and no button. */
const SCREENS_WITHOUT_DEMO = ["", "login", "signup", "terms", "pricing", "more"];

const HIDDEN_DEMOS_KEY = "coldmail:hidden-demos";
const TOUR_SEEN_KEY = "coldmail:tour-seen";

export interface GuestState {
  isGuest: boolean;
  /** Guests see demo data on every screen, except the ones where they hid it. */
  hiddenDemos: readonly string[];
  signInPromptOpen: boolean;
  tourOpen: boolean;
}

export const INITIAL_GUEST_STATE: GuestState = {
  isGuest: false,
  hiddenDemos: [],
  signInPromptOpen: false,
  tourOpen: false,
};

let state = INITIAL_GUEST_STATE;
const listeners = new Set<() => void>();

function update(patch: Partial<GuestState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function getGuestState(): GuestState {
  return state;
}

export function subscribeToGuestState(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readHiddenDemos(): string[] {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(HIDDEN_DEMOS_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

export function setGuest(isGuest: boolean) {
  // Someone with an account knows the app, so don't greet them with the tour on sign-out.
  if (!isGuest) writeStorage(TOUR_SEEN_KEY, "true");
  if (state.isGuest === isGuest) return;
  update(isGuest ? { isGuest, hiddenDemos: readHiddenDemos() } : INITIAL_GUEST_STATE);
}

/** "/campaigns/Some%20name" and "/campaigns" are the same screen: "campaigns". */
export function screenFromPath(pathname: string): string {
  return pathname.split("/")[1] ?? "";
}

export function screenHasDemo(screen: string): boolean {
  return !SCREENS_WITHOUT_DEMO.includes(screen);
}

/** Never true for someone signed in. */
export function isDemoOn(screen: string): boolean {
  return state.isGuest && screenHasDemo(screen) && !state.hiddenDemos.includes(screen);
}

/** Toggling remounts the screen, so the button has to be told to take focus back. */
let demoButtonNeedsFocus = false;

export function takeDemoButtonFocus(): boolean {
  const needsFocus = demoButtonNeedsFocus;
  demoButtonNeedsFocus = false;
  return needsFocus;
}

export function toggleDemo(screen: string) {
  demoButtonNeedsFocus = true;
  const hiddenDemos = state.hiddenDemos.includes(screen)
    ? state.hiddenDemos.filter((s) => s !== screen)
    : [...state.hiddenDemos, screen];
  try {
    sessionStorage.setItem(HIDDEN_DEMOS_KEY, JSON.stringify(hiddenDemos));
  } catch {
    // Storage can be blocked. The choice then lasts until the page reloads.
  }
  update({ hiddenDemos });
}

/** Call before following a link between two screens, so demo data doesn't vanish on the way. */
export function carryDemoTo(screen: string) {
  if (!isDemoOn(screenFromPath(window.location.pathname)) || isDemoOn(screen)) return;
  toggleDemo(screen);
  demoButtonNeedsFocus = false;
}

export function setSignInPromptOpen(signInPromptOpen: boolean) {
  update({ signInPromptOpen });
}

export function setTourOpen(tourOpen: boolean) {
  update({ tourOpen });
}

/** While a screen loads, both versions of it are in the page. Only one is visible. */
export function findTourTarget(name: string): HTMLElement | undefined {
  const targets = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`));
  return targets.find((target) => target.getClientRects().length > 0);
}

export function openTourOnFirstVisit() {
  if (readStorage(TOUR_SEEN_KEY)) return;
  writeStorage(TOUR_SEEN_KEY, "true");
  // With storage blocked, every page would look like a first visit.
  if (readStorage(TOUR_SEEN_KEY)) setTourOpen(true);
}

/** Back to the same tab after signing in. Not to a detail page: demo records aren't real. */
export function signInHref(pathname: string): string {
  return `/login?next=/${screenFromPath(pathname)}`;
}

/** A menu item is gone once clicked, so focus has to return to the button of its menu. */
let menuButton: HTMLElement | null = null;

export function takeMenuButton(): HTMLElement | null {
  const button = menuButton;
  menuButton = null;
  return button;
}

/**
 * Call at the top of every handler that creates, changes, deletes or sends something:
 *
 *   if (!requireAccount()) return;
 *
 * Guests get the sign-in prompt and `false`. Signed-in users always get `true`.
 */
export function requireAccount(): boolean {
  if (!state.isGuest) return true;
  const menu = document.activeElement?.closest('[role="menu"]');
  menuButton = document.getElementById(menu?.getAttribute("aria-labelledby") ?? "");
  setSignInPromptOpen(true);
  return false;
}
