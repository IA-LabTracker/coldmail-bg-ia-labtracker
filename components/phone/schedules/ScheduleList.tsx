"use client";

import { CalendarClock } from "lucide-react";
import { Schedule } from "@/types";
import { EmptyTable } from "@/components/phone/shared/EmptyTable";
import { Panel } from "@/components/phone/shared/Page";
import { RowMenu } from "@/components/phone/shared/RowMenu";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { DropdownMenuItem } from "@/components/phone/ui/dropdown-menu";
import { describeTiming } from "@/lib/scheduleText";
import { scheduleStatus } from "@/lib/statusTone";

interface ScheduleListProps {
  schedules: Schedule[];
  /** Whether a filter could be what is hiding the schedules. */
  isFiltered: boolean;
  onOpen: (schedule: Schedule) => void;
  onEdit: (schedule: Schedule) => void;
  onToggleStatus: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
}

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
      <Panel>
        {schedules.map((schedule) => {
          const timing = describeTiming(schedule);
          const status = scheduleStatus(schedule.status);
          const sent = `${schedule.leads_sent} of ${schedule.total_leads}`;

          return (
            <div key={schedule.id} className="group relative flex items-center gap-3 py-3.5">
              <div className="min-w-0 flex-1 space-y-1">
                <button
                  type="button"
                  onClick={() => onOpen(schedule)}
                  className="block max-w-full truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {schedule.name}
                </button>

                <p className="truncate text-[13px] text-muted-foreground">{timing}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                  <StatusDot {...status} />
                  <span>{sent} sent</span>
                </div>
              </div>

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
