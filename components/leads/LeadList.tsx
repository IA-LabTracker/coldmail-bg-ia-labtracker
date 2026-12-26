"use client";

import { Trash2, Users } from "lucide-react";
import { Email } from "@/types";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { StatusDot } from "@/components/shared/StatusDot";
import { Checkbox } from "@/components/ui/checkbox";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { emailStatus, temperature } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

interface LeadListProps {
  leads: Email[];
  selectedIds: Set<string>;
  isAllSelected: boolean;
  /** Below `lg` the checkboxes only show while selecting. */
  isSelecting: boolean;
  showCampaign: boolean;
  onSelectAll: () => void;
  onSelect: (id: string, visibleLeads: Email[], shiftKey: boolean) => void;
  onOpen: (lead: Email) => void;
  onDelete: (lead: Email) => void;
}

const COLUMNS =
  "lg:grid lg:grid-cols-[1.25rem_minmax(0,1.3fr)_minmax(0,1.6fr)_6rem_4.5rem_2.25rem] lg:gap-4 xl:grid-cols-[1.25rem_minmax(0,1.5fr)_minmax(0,1.6fr)_6rem_4.5rem_minmax(0,1fr)_4rem_2.25rem]";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** One lead per row. Pressing the row opens the lead. */
export function LeadList({
  leads,
  selectedIds,
  isAllSelected,
  isSelecting,
  showCampaign,
  onSelectAll,
  onSelect,
  onOpen,
  onDelete,
}: LeadListProps) {
  const { visibleItems, hasMore, sentinelRef } = useInfiniteScroll(leads);

  if (leads.length === 0) {
    return (
      <EmptyTable
        icon={Users}
        title="No leads match"
        description="Try another search, or clear the filters."
      />
    );
  }

  return (
    <div className="rounded-2xl bg-card px-4 lg:rounded-none lg:bg-transparent lg:px-0">
      <div
        className={cn(
          "items-center gap-3 border-b border-border py-2.5 text-[13px] text-muted-foreground",
          isSelecting ? "flex" : "hidden",
          COLUMNS,
        )}
      >
        <Checkbox
          checked={isAllSelected}
          onCheckedChange={onSelectAll}
          aria-label="Select every lead in this list"
        />
        <span className="lg:hidden">Select all {leads.length}</span>
        <span className="max-lg:hidden">Name</span>
        <span className="max-lg:hidden">Contact</span>
        <span className="max-lg:hidden">Status</span>
        <span className="max-lg:hidden">Interest</span>
        <span className="max-xl:hidden">{showCampaign ? "Campaign" : "Region"}</span>
        <span className="max-xl:hidden">Added</span>
      </div>

      <ul className="divide-y divide-border">
        {visibleItems.map((lead) => {
          const name = lead.lead_name || lead.company;
          const status = emailStatus(lead.status);
          const interest = temperature(lead.lead_classification);
          const isSelected = selectedIds.has(lead.id);

          return (
            <li
              key={lead.id}
              className={cn(
                "group relative flex items-center gap-3 py-3.5 lg:py-3",
                COLUMNS,
                isSelected && "max-lg:-mx-4 max-lg:bg-highlight max-lg:px-4 lg:bg-highlight",
              )}
            >
              <Checkbox
                checked={isSelected}
                onClick={(event) => onSelect(lead.id, visibleItems, event.shiftKey)}
                aria-label={`Select ${name}`}
                className={cn("z-10", !isSelecting && "max-lg:hidden")}
              />

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpen(lead)}
                  className="block max-w-full truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:lg:text-link lg:text-sm"
                >
                  {name}
                </button>
                <p className="truncate text-[13px] text-muted-foreground">
                  {lead.lead_name ? lead.company : lead.email}
                </p>
              </div>

              <div className="min-w-0 text-sm max-lg:hidden">
                <p className="truncate">{lead.email}</p>
                {lead.phone && (
                  <p className="truncate text-[13px] text-muted-foreground">{lead.phone}</p>
                )}
              </div>
              <StatusDot {...status} className="shrink-0" />
              <StatusDot {...interest} className="max-lg:hidden" />
              <span className="truncate text-sm text-muted-foreground max-xl:hidden">
                {(showCampaign ? lead.campaign_name : lead.region) || "None"}
              </span>
              <span className="text-sm text-muted-foreground max-xl:hidden">
                {lead.created_at && shortDate.format(new Date(lead.created_at))}
              </span>
              <button
                type="button"
                onClick={() => onDelete(lead)}
                aria-label={`Delete ${name}`}
                className="z-10 flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-danger focus-visible:opacity-100 group-hover:opacity-100 max-lg:hidden"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          );
        })}
      </ul>

      {hasMore && (
        <div ref={sentinelRef} className="py-4 text-center text-sm text-muted-foreground">
          Loading more
        </div>
      )}
    </div>
  );
}
