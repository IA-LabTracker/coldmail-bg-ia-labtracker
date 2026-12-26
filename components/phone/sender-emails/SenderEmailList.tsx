"use client";

import { useState } from "react";
import Link from "next/link";
import { SenderEmail } from "@/types";
import { PlatformIndicator } from "@/components/phone/sender-emails/PlatformIndicator";
import { ConfirmDeleteDialog } from "@/components/phone/shared/ConfirmDeleteDialog";
import { Panel } from "@/components/phone/shared/Page";
import { RowMenu } from "@/components/phone/shared/RowMenu";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { DropdownMenuItem } from "@/components/phone/ui/dropdown-menu";
import { senderStatus } from "@/lib/statusTone";

interface SenderEmailListProps {
  senderEmails: SenderEmail[];
  onEdit: (senderEmail: SenderEmail) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
}

/** One mailbox per row. Pressing the row opens the mailbox. */
export function SenderEmailList({
  senderEmails,
  onEdit,
  onDelete,
  onSetDefault,
}: SenderEmailListProps) {
  // The target outlives the dialog, so its name stays while the dialog closes.
  const [deleteTarget, setDeleteTarget] = useState<SenderEmail | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div>
      <Panel>
        {senderEmails.map((senderEmail) => {
          const limit =
            senderEmail.daily_limit > 0 ? `${senderEmail.daily_limit} a day` : "No limit";
          const hasPlatform = !!senderEmail.platform && senderEmail.platform !== "none";

          return (
            <div key={senderEmail.id} className="group relative flex items-center gap-3 py-3.5">
              <div className="min-w-0 flex-1 space-y-1">
                <Link
                  href={`/sender-emails/${senderEmail.id}`}
                  className="block truncate text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {senderEmail.email_address}
                </Link>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                  <StatusDot {...senderStatus(senderEmail.status)} />
                  {hasPlatform && <PlatformIndicator platform={senderEmail.platform} />}
                  <span>{limit}</span>
                  {senderEmail.is_default && <span>Default</span>}
                </div>
              </div>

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
