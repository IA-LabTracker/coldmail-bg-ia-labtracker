"use client";

import { MessageSquare } from "lucide-react";
import { LinkedInMessage } from "@/types";
import { EmptyTable } from "@/components/phone/shared/EmptyTable";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { Checkbox } from "@/components/phone/ui/checkbox";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { linkedInStatus } from "@/lib/statusTone";
import { cn } from "@/lib/utils";

interface LinkedInListProps {
  people: LinkedInMessage[];
  selectedIds: Set<string>;
  isAllSelected: boolean;
  /** The checkboxes only show while selecting. */
  isSelecting: boolean;
  onSelectAll: () => void;
  onSelect: (id: string, visiblePeople: LinkedInMessage[], shiftKey: boolean) => void;
  onOpen: (person: LinkedInMessage) => void;
}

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
          aria-label="Select everyone in this list"
        />
        <span>Select all {people.length}</span>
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
                "group relative flex items-center gap-3 py-3.5",
                isSelected && "-mx-4 bg-highlight px-4",
              )}
            >
              <Checkbox
                checked={isSelected}
                onClick={(event) => onSelect(person.id, visibleItems, event.shiftKey)}
                aria-label={`Select ${name}`}
                className={cn("z-10", !isSelecting && "hidden")}
              />

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpen(person)}
                  className="block max-w-full truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {name}
                </button>
                <p className="truncate text-[13px] text-muted-foreground">
                  {person.current_position}
                  <span>
                    {person.current_position && person.current_company && ", "}
                    {person.current_company}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <StatusDot {...linkedInStatus(person.status)} />
                <span className="text-[13px] text-muted-foreground">{added}</span>
              </div>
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
