"use client";

import { MessageSquare, Trash2 } from "lucide-react";
import { LinkedInMessage } from "@/types";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { StatusDot } from "@/components/shared/StatusDot";
import { Checkbox } from "@/components/ui/checkbox";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { linkedInStatus, temperature } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

interface LinkedInListProps {
  people: LinkedInMessage[];
  selectedIds: Set<string>;
  isAllSelected: boolean;
  /** Below `lg` the checkboxes only show while selecting. */
  isSelecting: boolean;
  onSelectAll: () => void;
  onSelect: (id: string, visiblePeople: LinkedInMessage[], shiftKey: boolean) => void;
  onOpen: (person: LinkedInMessage) => void;
  onDelete: (person: LinkedInMessage) => void;
}

const COLUMNS =
  "lg:grid lg:grid-cols-[1.25rem_minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,1.6fr)_6rem_4.5rem_4rem_2.25rem] lg:gap-4";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function personName(message: LinkedInMessage): string {
  return `${message.first_name} ${message.last_name}`.trim() || "Unknown person";
}

/** One person per row. Pressing the row opens the conversation. */
export function LinkedInList({
  people,
  selectedIds,
  isAllSelected,
  isSelecting,
  onSelectAll,
  onSelect,
  onOpen,
  onDelete,
}: LinkedInListProps) {
  const { visibleItems, hasMore, sentinelRef } = useInfiniteScroll(people);

  if (people.length === 0) {
    return (
      <EmptyTable
        icon={MessageSquare}
        title="No messages match"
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
          aria-label="Select everyone in this list"
        />
        <span className="lg:hidden">Select all {people.length}</span>
        <span className="max-lg:hidden">Name</span>
        <span className="max-lg:hidden">Company</span>
        <span className="max-lg:hidden">Last message</span>
        <span className="max-lg:hidden">Status</span>
        <span className="max-lg:hidden">Interest</span>
        <span className="max-lg:hidden">Added</span>
      </div>

      <ul className="divide-y divide-border">
        {visibleItems.map((person) => {
          const name = personName(person);
          const isSelected = selectedIds.has(person.id);
          const added = person.created_at && shortDate.format(new Date(person.created_at));

          return (
            <li
              key={person.id}
              className={cn(
                "group relative flex items-center gap-3 py-3.5 lg:py-3",
                COLUMNS,
                isSelected && "max-lg:-mx-4 max-lg:bg-highlight max-lg:px-4 lg:bg-highlight",
              )}
            >
              <Checkbox
                checked={isSelected}
                onClick={(event) => onSelect(person.id, visibleItems, event.shiftKey)}
                aria-label={`Select ${name}`}
                className={cn("z-10", !isSelecting && "max-lg:hidden")}
              />

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpen(person)}
                  className="block max-w-full truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:lg:text-link lg:text-sm"
                >
                  {name}
                </button>
                <p className="truncate text-[13px] text-muted-foreground">
                  {person.current_position}
                  <span className="lg:hidden">
                    {person.current_position && person.current_company && ", "}
                    {person.current_company}
                  </span>
                </p>
              </div>

              <span className="truncate text-sm max-lg:hidden">
                {person.current_company || "None"}
              </span>
              <span className="truncate text-sm text-muted-foreground max-lg:hidden">
                {person.response_content || person.message_sent || "None"}
              </span>
              <div className="flex shrink-0 flex-col items-end gap-0.5 lg:items-start">
                <StatusDot {...linkedInStatus(person.status)} />
                <span className="text-[13px] text-muted-foreground lg:hidden">{added}</span>
              </div>
              <StatusDot {...temperature(person.lead_classification)} className="max-lg:hidden" />
              <span className="text-sm text-muted-foreground max-lg:hidden">{added}</span>
              <button
                type="button"
                onClick={() => onDelete(person)}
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
