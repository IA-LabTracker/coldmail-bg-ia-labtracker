"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Email } from "@/types";

/** PostgREST returns at most this many rows per request. */
const PAGE_SIZE = 1000;

/** Every lead of the user, newest first. */
export function useLeads() {
  const { user } = useAuth();
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");

    try {
      const all: Email[] = [];
      for (let offset = 0; ; offset += PAGE_SIZE) {
        const { data, error: fetchError } = await supabase
          .from("emails")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .range(offset, offset + PAGE_SIZE - 1);

        if (fetchError) throw fetchError;
        const page = data ?? [];
        all.push(...page);
        if (page.length < PAGE_SIZE) break;
      }
      setEmails(all);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { emails, setEmails, loading, error, setError, refetch };
}
