"use client";

import { CalendarClock } from "lucide-react";
import { Schedule } from "@/types";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { Panel } from "@/components/shared/Page";
import { RowMenu } from "@/components/shared/RowMenu";
import { StatusDot } from "@/components/shared/StatusDot";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { describeTiming, formatRun } from "@/lib/scheduleText";
import { scheduleStatus } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

interface ScheduleListProps {
  schedules: Schedule[];
  /** Whether a filter could be what is hiding the schedules. */
  isFiltered: boolean;
  onOpen: (schedule: Schedule) => void;
  onEdit: (schedule: Schedule) => void;
  onToggleStatus: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
}

const COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.3fr)_minmax(0,1.1fr)_5rem_6.5rem_2.25rem] lg:gap-6";

/** One schedule per row. Pressing the row opens its details. */
export function ScheduleList({
  schedules,
  isFiltered,
  onOpen,
  onEdit,
  onToggleStatus,
  onDelete,
}: ScheduleListProps) {
  if (schedules.length === 0) {
    return (
      <EmptyTable
        icon={CalendarClock}
        title={isFiltered ? "No schedule matches" : "No schedules yet"}
        description={
          isFiltered
            ? "Try another name or filter."
            : "Create one to send emails on a date or on chosen weekdays."
        }
      />
    );
  }

  return (
    <div>
      <div
        aria-hidden
        className={cn(
          "hidden border-b border-border py-2.5 text-[13px] text-muted-foreground",
          COLUMNS,
        )}
      >
        <span>Name</span>
        <span>When</span>
        <span>Next run</span>
        <span>Sent</span>
        <span>Status</span>
      </div>

      <Panel>
        {schedules.map((schedule) => {
          const timing = describeTiming(schedule);
          const status = scheduleStatus(schedule.status);
          const sent = `${schedule.leads_sent} of ${schedule.total_leads}`;

          return (
            <div
              key={schedule.id}
              className={cn("group relative flex items-center gap-3 py-3.5 lg:py-3", COLUMNS)}
            >
              <div className="min-w-0 flex-1 space-y-1 lg:space-y-0">
                <button
                  type="button"
                  onClick={() => onOpen(schedule)}
                  className="block max-w-full truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:lg:text-link lg:text-sm"
                >
                  {schedule.name}
                </button>
                <p className="truncate text-[13px] text-muted-foreground max-lg:hidden">
                  {schedule.lead_selections.map((selection) => selection.campaignName).join(", ")}
                </p>
                <p className="truncate text-[13px] text-muted-foreground lg:hidden">{timing}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground lg:hidden">
                  <StatusDot {...status} />
                  <span>{sent} sent</span>
                </div>
              </div>

              <span className="text-sm max-lg:hidden">{timing}</span>
              <span className="text-sm text-muted-foreground max-lg:hidden">
                {schedule.next_run_at ? formatRun(schedule.next_run_at) : "None"}
              </span>
              <span className="text-sm text-muted-foreground max-lg:hidden">{sent}</span>
              <StatusDot {...status} className="max-lg:hidden" />

              <RowMenu label={`Options for ${schedule.name}`}>
                <DropdownMenuItem onSelect={() => onEdit(schedule)}>Edit</DropdownMenuItem>
                {schedule.status !== "completed" && (
                  <DropdownMenuItem onSelect={() => onToggleStatus(schedule)}>
                    {schedule.status === "active" ? "Pause" : "Activate"}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className="text-danger focus:text-danger"
                  onSelect={() => onDelete(schedule)}
                >
                  Delete
                </DropdownMenuItem>
              </RowMenu>
            </div>
          );
        })}
      </Panel>
    </div>
  );
}
