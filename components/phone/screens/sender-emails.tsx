"use client";

import { useCallback, useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { SenderEmail } from "@/types";
import { useSenderEmails, CreateSenderEmailInput } from "@/hooks/useSenderEmails";
import { supabase } from "@/lib/supabase";
import { requireAccount } from "@/lib/guest/store";
import { AppLayout } from "@/components/phone/AppLayout";
import { Button } from "@/components/phone/ui/button";
import { CreateSenderEmailDialog } from "@/components/phone/sender-emails/CreateSenderEmailDialog";
import { SenderEmailList } from "@/components/phone/sender-emails/SenderEmailList";
import { EmptyTable } from "@/components/phone/shared/EmptyTable";
import { Page, PageHeader } from "@/components/phone/shared/Page";
import { RowsSkeleton } from "@/components/phone/shared/ScreenSkeleton";

export default function SenderEmailsPage() {
  const {
    senderEmails,
    loading,
    createSenderEmail,
    updateSenderEmail,
    deleteSenderEmail,
    setDefault,
    refetch,
  } = useSenderEmails();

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

  return (
    <AppLayout>
      <Page>
        <PageHeader
          title="Sender Emails"
          actions={<Button onClick={handleOpenCreate}>Add email</Button>}
        />

        {loading ? (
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
            onEdit={handleEdit}
            onDelete={deleteSenderEmail}
            onSetDefault={setDefault}
          />
        )}

        <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          Mailboxes in Zapmail?
          <Button
            variant="link"
            className="h-11 px-0 text-link"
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
