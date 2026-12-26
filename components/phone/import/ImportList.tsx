"use client";

import { ChevronRight } from "lucide-react";
import { ImportRow, ImportValidation } from "@/types";
import { Panel } from "@/components/phone/shared/Page";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { Checkbox } from "@/components/phone/ui/checkbox";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { cn } from "@/lib/utils";

interface ImportListProps {
  rows: ImportRow[];
  /** Which rows to show. */
  indexes: number[];
  problems: Map<number, ImportValidation[]>;
  selectedRows: Set<number>;
  selectAllState: boolean | "indeterminate";
  onSelectAll: () => void;
  onSelectRow: (rowIndex: number) => void;
  isSelecting: boolean;
  onOpen: (rowIndex: number) => void;
}

/** Pressing a row opens it for editing. */
export function ImportList({
  rows,
  indexes,
  problems,
  selectedRows,
  selectAllState,
  onSelectAll,
  onSelectRow,
  isSelecting,
  onOpen,
}: ImportListProps) {
  const { visibleItems, hasMore, sentinelRef } = useInfiniteScroll(indexes);

  return (
    <Panel>
      {isSelecting && (
        <label className="flex min-h-12 items-center gap-3 text-[13px] text-muted-foreground">
          <Checkbox checked={selectAllState} onCheckedChange={onSelectAll} />
          Select all {indexes.length}
        </label>
      )}
      {visibleItems.map((index) => {
        const row = rows[index];
        const name = row.lead_name || row.company || row.email || `Row ${index + 1}`;
        return (
          <div
            key={index}
            className={cn(
              "relative -mx-4 flex items-center gap-3 px-4 py-3.5",
              selectedRows.has(index) && "bg-highlight",
            )}
          >
            {isSelecting && (
              <Checkbox
                className="z-10"
                checked={selectedRows.has(index)}
                onCheckedChange={() => onSelectRow(index)}
                aria-label={`Select ${name}`}
              />
            )}
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => (isSelecting ? onSelectRow(index) : onOpen(index))}
                className="block max-w-full truncate text-left text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
              >
                {name}
              </button>
              <p className="truncate text-[13px] text-muted-foreground">
                {[row.lead_name && row.company, row.campaign_name || "No campaign"]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {problems.get(index)?.map((problem) => (
                <StatusDot
                  key={problem.field}
                  tone={problem.severity === "error" ? "bad" : "warn"}
                  label={problem.message}
                  className="mt-1 flex"
                />
              ))}
            </div>
            {!isSelecting && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
          </div>
        );
      })}
      {hasMore && (
        <div ref={sentinelRef} className="py-4 text-center text-sm text-muted-foreground">
          Loading more
        </div>
      )}
    </Panel>
  );
}
