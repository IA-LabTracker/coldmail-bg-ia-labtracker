"use client";

import { Users } from "lucide-react";
import { Email } from "@/types";
import { EmptyTable } from "@/components/phone/shared/EmptyTable";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { Checkbox } from "@/components/phone/ui/checkbox";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { emailStatus } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

interface LeadListProps {
  leads: Email[];
  selectedIds: Set<string>;
  isAllSelected: boolean;
  /** The checkboxes only show while selecting. */
  isSelecting: boolean;
  onSelectAll: () => void;
  onSelect: (id: string, visibleLeads: Email[], shiftKey: boolean) => void;
  onOpen: (lead: Email) => void;
}

/** One lead per row. Pressing the row opens the lead. */
export function LeadList({
  leads,
  selectedIds,
  isAllSelected,
  isSelecting,
  onSelectAll,
  onSelect,
  onOpen,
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
    <div className="rounded-2xl bg-card px-4">
      <div
        className={cn(
          "items-center gap-3 border-b border-border py-2.5 text-[13px] text-muted-foreground",
          isSelecting ? "flex" : "hidden",
        )}
      >
        <Checkbox
          checked={isAllSelected}
          onCheckedChange={onSelectAll}
          aria-label="Select every lead in this list"
        />
        <span>Select all {leads.length}</span>
      </div>

      <ul className="divide-y divide-border">
        {visibleItems.map((lead) => {
          const name = lead.lead_name || lead.company;
          const status = emailStatus(lead.status);
          const isSelected = selectedIds.has(lead.id);

          return (
            <li
              key={lead.id}
              className={cn(
                "group relative flex items-center gap-3 py-3.5",
                isSelected && "-mx-4 bg-highlight px-4",
              )}
            >
              <Checkbox
                checked={isSelected}
                onClick={(event) => onSelect(lead.id, visibleItems, event.shiftKey)}
                aria-label={`Select ${name}`}
                className={cn("z-10", !isSelecting && "hidden")}
              />

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpen(lead)}
                  className="block max-w-full truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {name}
                </button>
                <p className="truncate text-[13px] text-muted-foreground">
                  {lead.lead_name ? lead.company : lead.email}
                </p>
              </div>

              <StatusDot {...status} className="shrink-0" />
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
