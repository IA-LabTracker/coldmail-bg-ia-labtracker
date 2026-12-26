"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FileUp, LucideIcon, PenLine, Plus, Search } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { CreateLeadDialog } from "@/components/dashboard/CreateLeadDialog";
import { LeadBrowser } from "@/components/leads/LeadBrowser";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { Page, PageHeader } from "@/components/shared/Page";
import { RowsSkeleton } from "@/components/shared/ScreenSkeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLeads } from "@/hooks/useLeads";
import { useSenderEmails } from "@/hooks/useSenderEmails";

export default function LeadsPage() {
  const { emails, setEmails, loading, error, setError, refetch } = useLeads();
  const { senderEmails } = useSenderEmails();
  const [createOpen, setCreateOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const campaignNames = useMemo(
    () => Array.from(new Set(emails.map((email) => email.campaign_name).filter(Boolean))).sort(),
    [emails],
  );

  return (
    <AppLayout>
      <Page className="max-w-6xl">
        <PageHeader
          title="Leads"
          actions={
            <>
              <Button className="max-lg:hidden" onClick={() => setCreateOpen(true)}>
                New lead
              </Button>
              <Button
                size="icon"
                className="rounded-full lg:hidden"
                aria-label="Add leads"
                onClick={() => setAddOpen(true)}
              >
                <Plus className="h-[22px] w-[22px]" />
              </Button>
            </>
          }
        />

        {error && <ErrorMessage message={error} />}

        {loading ? (
          <RowsSkeleton rows={8} />
        ) : (
          <LeadBrowser
            emails={emails}
            setEmails={setEmails}
            onRefresh={refetch}
            onError={setError}
            emptyDescription="Add them by hand, import a file, or search for new ones."
            senderEmails={senderEmails}
            campaignNames={campaignNames}
          />
        )}
      </Page>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent aria-describedby={undefined} className="gap-2">
          <DialogHeader>
            <DialogTitle>Add leads</DialogTitle>
          </DialogHeader>
          <div className="divide-y divide-border">
            <button
              type="button"
              className={ADD_ROW_CLASS}
              onClick={() => {
                setAddOpen(false);
                setCreateOpen(true);
              }}
            >
              <AddOption icon={PenLine} title="New lead" hint="Type one in by hand" />
            </button>
            <Link href="/import" className={ADD_ROW_CLASS}>
              <AddOption icon={FileUp} title="Import a file" hint="CSV or Excel" />
            </Link>
            <Link href="/search" className={ADD_ROW_CLASS}>
              <AddOption icon={Search} title="Find leads" hint="Describe a target market" />
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      <CreateLeadDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={refetch}
        campaignNames={campaignNames}
        senderEmails={senderEmails}
      />
    </AppLayout>
  );
}

const ADD_ROW_CLASS =
  "flex w-full items-center gap-4 py-3.5 text-left transition-opacity active:opacity-60";

function AddOption({ icon: Icon, title, hint }: { icon: LucideIcon; title: string; hint: string }) {
  return (
    <>
      <Icon className="h-[22px] w-[22px] text-link" strokeWidth={1.75} />
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-[13px] text-muted-foreground">{hint}</span>
      </span>
    </>
  );
}
