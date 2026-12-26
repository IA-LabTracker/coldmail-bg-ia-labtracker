"use client";

import { useState } from "react";
import Link from "next/link";
import { SenderEmail } from "@/types";
import { PlatformIndicator } from "@/components/sender-emails/PlatformIndicator";
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog";
import { Panel } from "@/components/shared/Page";
import { RowMenu } from "@/components/shared/RowMenu";
import { StatusDot } from "@/components/shared/StatusDot";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { percent } from "@/lib/leadStats";
import { senderStatus } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

/** One row of the `sender_email_stats` RPC. The statuses don't overlap. */
export interface SenderEmailStats {
  sender_email_id: string;
  total: number;
  sent: number;
  replied: number;
  bounced: number;
  opened: number;
}

interface SenderEmailListProps {
  senderEmails: SenderEmail[];
  statsBySender: Map<string, SenderEmailStats>;
  onEdit: (senderEmail: SenderEmail) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
}

/** The results only fit from `xl` up. */
const COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,1fr)_6.5rem_5.5rem_6rem_2.25rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_7.5rem_6rem_4rem_5rem_6.5rem_2.25rem]";

/** One mailbox per row. Pressing the row opens the mailbox. */
export function SenderEmailList({
  senderEmails,
  statsBySender,
  onEdit,
  onDelete,
  onSetDefault,
}: SenderEmailListProps) {
  // The target outlives the dialog, so its name stays while the dialog closes.
  const [deleteTarget, setDeleteTarget] = useState<SenderEmail | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div>
      <div
        aria-hidden
        className={cn(
          "hidden border-b border-border py-2.5 text-[13px] text-muted-foreground",
          COLUMNS,
        )}
      >
        <span>Address</span>
        <span>Platform</span>
        <span>Limit</span>
        <span className="max-xl:hidden">Sent</span>
        <span className="max-xl:hidden">Replied</span>
        <span>Status</span>
      </div>

      <Panel>
        {senderEmails.map((senderEmail) => {
          const stats = statsBySender.get(senderEmail.id);
          const replied = stats?.replied ?? 0;
          const sent = stats ? stats.sent + stats.opened + stats.replied + stats.bounced : 0;
          const limit =
            senderEmail.daily_limit > 0 ? `${senderEmail.daily_limit} a day` : "No limit";
          const hasPlatform = !!senderEmail.platform && senderEmail.platform !== "none";

          return (
            <div
              key={senderEmail.id}
              className={cn("group relative flex items-center gap-3 py-3.5 lg:py-3", COLUMNS)}
            >
              <div className="min-w-0 flex-1 space-y-1 lg:space-y-0">
                <Link
                  href={`/sender-emails/${senderEmail.id}`}
                  className="block truncate text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:lg:text-link lg:text-sm"
                >
                  {senderEmail.email_address}
                </Link>
                <p className="truncate text-[13px] text-muted-foreground max-lg:hidden">
                  {[senderEmail.display_name, senderEmail.is_default && "default"]
                    .filter(Boolean)
                    .join(", ") || senderEmail.domain}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground lg:hidden">
                  <StatusDot {...senderStatus(senderEmail.status)} />
                  {hasPlatform && <PlatformIndicator platform={senderEmail.platform} />}
                  <span>{limit}</span>
                  {senderEmail.is_default && <span>Default</span>}
                </div>
              </div>

              <span className="text-sm max-lg:hidden">
                {hasPlatform ? <PlatformIndicator platform={senderEmail.platform} /> : "None"}
              </span>
              <span className="text-sm text-muted-foreground max-lg:hidden">{limit}</span>
              <span className="text-sm max-xl:hidden">{sent}</span>
              <span className="text-sm max-xl:hidden">{percent(replied, sent)}%</span>
              <StatusDot {...senderStatus(senderEmail.status)} className="max-lg:hidden" />

              <RowMenu label={`Options for ${senderEmail.email_address}`}>
                <DropdownMenuItem onSelect={() => onEdit(senderEmail)}>Edit</DropdownMenuItem>
                {!senderEmail.is_default && (
                  <DropdownMenuItem onSelect={() => onSetDefault(senderEmail.id)}>
                    Set as default
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className="text-danger focus:text-danger"
                  onSelect={() => {
                    setDeleteTarget(senderEmail);
                    setDeleteOpen(true);
                  }}
                >
                  Remove
                </DropdownMenuItem>
              </RowMenu>
            </div>
          );
        })}
      </Panel>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Remove ${deleteTarget?.email_address}?`}
        description="Its warm-up is removed too. The leads it contacted stay in your list."
        confirmLabel="Remove"
        onConfirm={() => deleteTarget && onDelete(deleteTarget.id)}
      />
    </div>
  );
}
