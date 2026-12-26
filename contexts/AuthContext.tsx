"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { GUEST_USER, setGuest } from "@/lib/guest/store";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";

/**
 * Set on sign-in and kept until the person signs out or chooses to go on as a guest.
 * If it is still there without a session, the session expired or couldn't be checked.
 */
const SIGNED_IN_KEY = "coldmail:signed-in";

/** Pages that stay open when a session ends. All others go to the login page. */
const PUBLIC_PATHS = ["/login", "/signup", "/terms"];

interface AuthContextType {
  /** Null while loading or after a session ended. For guests, `GUEST_USER`: check `isGuest`. */
  user: User | null;
  isGuest: boolean;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  exploreAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionEnd, setSessionEnd] = useState<"lost" | "signed-out" | null>(null);
  const pathname = usePathname();

  const exploreAsGuest = useCallback(() => {
    removeStorage(SIGNED_IN_KEY);
    // Before `setUser`: screens fetch as soon as `user` changes, and the data client
    // reads this flag to decide where that fetch goes.
    setGuest(true);
    setUser(GUEST_USER);
    setSessionEnd(null);
  }, []);

  useEffect(() => {
    let hadSession = false;

    const applySession = (nextSession: Session | null) => {
      setSession(nextSession);

      if (nextSession) {
        hadSession = true;
        writeStorage(SIGNED_IN_KEY, "true");
        setGuest(false);
        setUser(nextSession.user);
        setSessionEnd(null);
        return;
      }

      const isLost = readStorage(SIGNED_IN_KEY) !== null;
      if (isLost || hadSession) {
        setUser(null);
        setSessionEnd(isLost ? "lost" : "signed-out");
      } else {
        exploreAsGuest();
      }
    };

    const initAuth = async () => {
      const {
        data: { session: initialSession },
      } = await supabase.auth.getSession();
      applySession(initialSession);
      setLoading(false);
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      applySession(newSession);
    });

    return () => subscription?.unsubscribe();
  }, [exploreAsGuest]);

  // Turning into a guest here would look like their data is gone. A full page load also
  // drops whatever private data the open screen still holds, in every tab.
  const isLeaving = sessionEnd !== null && !PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (!isLeaving) return;
    window.location.replace(
      sessionEnd === "lost"
        ? "/login?message=We couldn't restore your session. Sign in to continue."
        : "/login",
    );
  }, [isLeaving, sessionEnd, pathname]);

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    removeStorage(SIGNED_IN_KEY);
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isGuest: !!user && !session,
      session,
      loading,
      signUp,
      signIn,
      signOut,
      exploreAsGuest,
    }),
    [user, session, loading, signUp, signIn, signOut, exploreAsGuest],
  );

  return <AuthContext.Provider value={value}>{isLeaving ? null : children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
