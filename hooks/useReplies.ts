"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { requireAccount } from "@/lib/guest/store";
import { ReplyIntent, classifyReply } from "@/lib/replyClassifier";
import { supabase } from "@/lib/supabase";
import { Email, ReplyAction } from "@/types";

export interface Reply {
  email: Email;
  intent: ReplyIntent;
  isArchived: boolean;
}

/** Leads that wrote back, most recent first, with what was done about each reply. */
export function useReplies() {
  const { user } = useAuth();
  const [emails, setEmails] = useState<Email[]>([]);
  const [actions, setActions] = useState<Map<string, ReplyAction>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const [emailsRes, actionsRes] = await Promise.all([
        supabase
          .from("emails")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "replied")
          .not("reply_we_got", "is", null)
          .order("updated_at", { ascending: false }),
        supabase.from("reply_actions").select("*").eq("user_id", user.id),
      ]);
      if (emailsRes.error) throw emailsRes.error;
      if (actionsRes.error) throw actionsRes.error;
      setEmails((emailsRes.data as Email[]) || []);
      const rows = (actionsRes.data as ReplyAction[]) || [];
      setActions(new Map(rows.map((action) => [action.email_id, action])));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load replies");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const replies = useMemo<Reply[]>(
    () =>
      emails.map((email) => {
        const action = actions.get(email.id);
        return {
          email,
          intent:
            (action?.intent_override as ReplyIntent | null | undefined) ??
            classifyReply(email.reply_we_got),
          isArchived: action?.is_archived ?? false,
        };
      }),
    [emails, actions],
  );

  /** Resolves to whether it was saved. */
  const setArchived = useCallback(
    async (email: Email, isArchived: boolean): Promise<boolean> => {
      if (!user || !requireAccount()) return false;
      const { data, error: upsertError } = await supabase
        .from("reply_actions")
        .upsert(
          {
            email_id: email.id,
            user_id: user.id,
            intent_override: actions.get(email.id)?.intent_override ?? null,
            is_archived: isArchived,
            archived_at: isArchived ? new Date().toISOString() : null,
          },
          { onConflict: "email_id" },
        )
        .select()
        .single();
      if (upsertError) {
        toast.error(upsertError.message);
        return false;
      }
      setActions((current) => new Map(current).set(email.id, data as ReplyAction));
      toast.success(isArchived ? "Reply archived" : "Reply moved back to the inbox");
      return true;
    },
    [user, actions],
  );

  const markDeal = useCallback(
    async (email: Email, status: "won" | "lost") => {
      if (!requireAccount()) return;
      const previous = emails;
      const patch = { deal_status: status, deal_closed_at: new Date().toISOString() };
      setEmails(previous.map((item) => (item.id === email.id ? { ...item, ...patch } : item)));

      const { error: updateError } = await supabase.from("emails").update(patch).eq("id", email.id);
      if (updateError) {
        setEmails(previous);
        toast.error(updateError.message);
        return;
      }
      toast.success(status === "won" ? "Deal closed as won" : "Deal closed as lost");
    },
    [emails],
  );

  return { replies, loading, error, refetch, setArchived, markDeal };
}
