"use client";

import { useState, useEffect } from "react";
import { Email, SenderEmail } from "@/types";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { DispatchDialog } from "@/components/dashboard/DispatchDialog";
import { SelectionBar } from "@/components/shared/SelectionBar";

interface BulkActionsProps {
  selectedEmails: Email[];
  onClear: () => void;
  onBulkDelete: () => void;
}

export function BulkActions({ selectedEmails, onClear, onBulkDelete }: BulkActionsProps) {
  const { user } = useAuth();
  const [senderEmails, setSenderEmails] = useState<SenderEmail[]>([]);
  const [dispatchOpen, setDispatchOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("sender_emails")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setSenderEmails(data);
      });
  }, [user]);

  if (selectedEmails.length === 0) return null;

  return (
    <>
      <SelectionBar
        label={`${selectedEmails.length} ${selectedEmails.length === 1 ? "lead" : "leads"} selected`}
      >
        {/* On phones, "Done" beside the search does this. */}
        <Button
          onClick={onClear}
          variant="ghost"
          size="sm"
          className="text-muted-foreground max-lg:hidden"
        >
          Clear
        </Button>
        <Button onClick={onBulkDelete} variant="outline" size="sm" className="text-danger">
          Delete
        </Button>
        <Button onClick={() => setDispatchOpen(true)} size="sm">
          Send email
        </Button>
      </SelectionBar>

      <DispatchDialog
        open={dispatchOpen}
        onOpenChange={setDispatchOpen}
        selectedEmails={selectedEmails}
        senderEmails={senderEmails}
        onDispatchComplete={onClear}
      />
    </>
  );
}
