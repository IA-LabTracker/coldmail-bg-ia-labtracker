"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { LinkedInMessage } from "@/types";

/** Every LinkedIn message of the user, newest first, and how to delete them. */
export function usePhoneLinkedInMessages() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<LinkedInMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const { data, error: fetchError } = await supabase
        .from("linkedin_messages")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (fetchError) throw fetchError;
      setMessages(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load LinkedIn messages");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const deleteOne = useCallback(async (id: string) => {
    if (!requireAccount()) return;
    try {
      const { error: deleteError } = await supabase.from("linkedin_messages").delete().eq("id", id);
      if (deleteError) throw deleteError;
      setMessages((prev) => prev.filter((message) => message.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete message");
    }
  }, []);

  const deleteMany = useCallback(async (ids: Set<string>) => {
    if (!requireAccount()) return;
    try {
      const { error: deleteError } = await supabase
        .from("linkedin_messages")
        .delete()
        .in("id", Array.from(ids));
      if (deleteError) throw deleteError;
      setMessages((prev) => prev.filter((message) => !ids.has(message.id)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete messages");
    }
  }, []);

  return { messages, loading, error, refetch, deleteOne, deleteMany };
}
