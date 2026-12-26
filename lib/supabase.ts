import { createBrowserClient } from "@supabase/ssr";
import { guestClient } from "@/lib/guest/client";
import { getGuestState } from "@/lib/guest/store";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

const client = createBrowserClient(supabaseUrl, supabaseAnonKey);

/**
 * The app's Supabase client. For guests, `from` and `rpc` go to the in-memory guest client,
 * so no screen has to know about guest mode to read data. `auth` is always the real one.
 */
export const supabase = new Proxy(client, {
  get(target, property) {
    if ((property === "from" || property === "rpc") && getGuestState().isGuest) {
      return guestClient[property];
    }
    const value = Reflect.get(target, property);
    return typeof value === "function" ? value.bind(target) : value;
  },
});
