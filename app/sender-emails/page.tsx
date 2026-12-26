"use client";

import { useState, useCallback, useEffect } from "react";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { SenderEmail } from "@/types";
import { useSenderEmails, CreateSenderEmailInput } from "@/hooks/useSenderEmails";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { CreateSenderEmailDialog } from "@/components/sender-emails/CreateSenderEmailDialog";
import { SenderEmailList, SenderEmailStats } from "@/components/sender-emails/SenderEmailList";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";

export default function SenderEmailsPage() {
  const { user } = useAuth();
  const {
    senderEmails,
    loading,
    createSenderEmail,
    updateSenderEmail,
    deleteSenderEmail,
    setDefault,
    refetch,
  } = useSenderEmails();

  const [statsBySender, setStatsBySender] = useState<Map<string, SenderEmailStats>>(new Map());
  const [statsLoading, setStatsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEmail, setEditingEmail] = useState<SenderEmail | null>(null);
  const [zapmailSyncing, setZapmailSyncing] = useState(false);

  const handleZapmailSync = useCallback(async () => {
    if (!requireAccount()) return;
    setZapmailSyncing(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        toast.error("Session expired");
        return;
      }

      const res = await fetch("/api/zapmail/sync", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const body = await res.json();

      if (!res.ok) {
        toast.error(body.error || "Failed to sync Zapmail");
        return;
      }

      toast.success(
        body.total === 0
          ? "No mailbox found in Zapmail"
          : `${body.total} mailbox${body.total === 1 ? "" : "es"} synced`,
      );
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to sync");
    } finally {
      setZapmailSyncing(false);
    }
  }, [refetch]);

  // Fetch per-sender aggregates via RPC. Returns one row per sender
  // instead of every email — server does the COUNT, client just maps.
  useEffect(() => {
    if (!user) return;
    setStatsLoading(true);
    supabase.rpc("sender_email_stats").then(({ data, error }) => {
      if (error) {
        toast.error(error.message);
        setStatsLoading(false);
        return;
      }
      const map = new Map<string, SenderEmailStats>();
      for (const row of (data as SenderEmailStats[]) || []) {
        map.set(row.sender_email_id, row);
      }
      setStatsBySender(map);
      setStatsLoading(false);
    });
  }, [user]);

  const handleOpenCreate = useCallback(() => {
    setEditingEmail(null);
    setDialogOpen(true);
  }, []);

  const handleEdit = useCallback((senderEmail: SenderEmail) => {
    setEditingEmail(senderEmail);
    setDialogOpen(true);
  }, []);

  const handleSave = useCallback(
    async (input: CreateSenderEmailInput) => {
      const result = await createSenderEmail(input);
      return !!result;
    },
    [createSenderEmail],
  );

  const isLoading = loading || statsLoading;

  return (
    <AppLayout>
      <Page>
        <PageHeader
          title="Sender emails"
          actions={<Button onClick={handleOpenCreate}>Add email</Button>}
        />

        {isLoading ? (
          <RowsSkeleton />
        ) : senderEmails.length === 0 ? (
          <EmptyTable
            icon={Mail}
            title="No mailboxes yet"
            description="Add the address your campaigns will be sent from."
          />
        ) : (
          <SenderEmailList
            senderEmails={senderEmails}
            statsBySender={statsBySender}
            onEdit={handleEdit}
            onDelete={deleteSenderEmail}
            onSetDefault={setDefault}
          />
        )}

        <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          Mailboxes in Zapmail?
          <Button
            variant="link"
            className="h-11 px-0 text-link lg:h-8"
            onClick={handleZapmailSync}
            disabled={zapmailSyncing}
          >
            {zapmailSyncing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sync them
          </Button>
        </div>
      </Page>

      <CreateSenderEmailDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingEmail(null);
        }}
        editingEmail={editingEmail}
        onSave={handleSave}
        onUpdate={updateSenderEmail}
      />
    </AppLayout>
  );
}
