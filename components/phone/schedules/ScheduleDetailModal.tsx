"use client";

import { Schedule, SenderEmail } from "@/types";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { Button } from "@/components/phone/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/phone/ui/dialog";
import { percent } from "@/lib/leadStats";
import { describeTiming, formatRun } from "@/lib/scheduleText";
import { scheduleStatus } from "@/lib/statusTone";

interface ScheduleDetailModalProps {
  schedule: Schedule | null;
  senderEmails: SenderEmail[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}

export function ScheduleDetailModal({
  schedule,
  senderEmails,
  open,
  onOpenChange,
  onEdit,
  onToggleStatus,
  onDelete,
}: ScheduleDetailModalProps) {
  if (!schedule) return null;

  const sender = senderEmails.find((s) => s.id === schedule.sender_email_id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6">
        <DialogHeader>
          <DialogTitle className="break-words">{schedule.name}</DialogTitle>
          <DialogDescription>{describeTiming(schedule)}</DialogDescription>
        </DialogHeader>

        <div className="min-w-0 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4 text-sm">
              <StatusDot {...scheduleStatus(schedule.status)} />
              <span className="text-muted-foreground">
                {schedule.leads_sent} of {schedule.total_leads} sent
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-chart"
                style={{ width: `${percent(schedule.leads_sent, schedule.total_leads)}%` }}
              />
            </div>
          </div>

          <dl className="space-y-3 text-sm">
            {schedule.next_run_at && (
              <DetailRow label="Next run">{formatRun(schedule.next_run_at)}</DetailRow>
            )}
            {schedule.last_run_at && (
              <DetailRow label="Last run">{formatRun(schedule.last_run_at)}</DetailRow>
            )}
            <DetailRow label="Sender">{sender?.email_address ?? "Not chosen"}</DetailRow>
          </dl>

          <div>
            <h3 className="text-sm font-semibold">Campaigns</h3>
            <ul className="mt-1 divide-y divide-border text-sm">
              {schedule.lead_selections.map((selection) => (
                <li
                  key={selection.campaignName}
                  className="flex items-center justify-between gap-4 py-2.5"
                >
                  <span className="min-w-0 truncate">{selection.campaignName}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {selection.allLeads ? "All leads" : countLeads(selection.leadIds.length)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            className="text-danger hover:text-danger sm:-ml-4"
            onClick={onDelete}
          >
            Delete
          </Button>
          <div className="flex gap-2 max-sm:[&>button]:flex-1">
            {schedule.status !== "completed" && (
              <Button variant="outline" onClick={onToggleStatus}>
                {schedule.status === "active" ? "Pause" : "Activate"}
              </Button>
            )}
            <Button onClick={onEdit}>Edit</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-right">{children}</dd>
    </div>
  );
}

function countLeads(count: number): string {
  return `${count} ${count === 1 ? "lead" : "leads"}`;
}
