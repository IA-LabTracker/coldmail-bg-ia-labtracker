"use client";

import { ImportRow, ImportValidation } from "@/types";
import { EditableCell } from "@/components/import/EditableCell";
import { IMPORT_FIELDS, ImportField } from "@/components/import/importFields";
import { Checkbox } from "@/components/ui/checkbox";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

export interface ImportRowsProps {
  rows: ImportRow[];
  /** Which rows to show. */
  indexes: number[];
  problems: Map<number, ImportValidation[]>;
  selectedRows: Set<number>;
  selectAllState: boolean | "indeterminate";
  onSelectAll: () => void;
  onSelectRow: (rowIndex: number) => void;
}

interface ImportTableProps extends ImportRowsProps {
  onRowUpdate: (rowIndex: number, field: ImportField, value: string) => void;
}

const HEAD_CLASS = "h-9 whitespace-nowrap first:pl-4 last:pr-4";
const CELL_CLASS = "px-1 py-1 first:pl-4 last:pr-4";

/** From `lg` up. Phones get `ImportList`. */
export function ImportTable({
  rows,
  indexes,
  problems,
  selectedRows,
  selectAllState,
  onSelectAll,
  onSelectRow,
  onRowUpdate,
}: ImportTableProps) {
  const { visibleItems, hasMore, sentinelRef } = useInfiniteScroll(indexes);

  return (
    <div className="max-h-[60vh] overflow-auto rounded-xl border border-border">
      <table className="w-full min-w-[78rem] text-sm">
        <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_hsl(var(--border))] [&_tr]:border-0">
          <TableRow>
            <TableHead className={HEAD_CLASS}>
              <Checkbox
                className="block"
                checked={selectAllState}
                onCheckedChange={onSelectAll}
                aria-label="Select every row in this list"
              />
            </TableHead>
            <TableHead className={HEAD_CLASS}>Row</TableHead>
            {IMPORT_FIELDS.map((field) => (
              <TableHead key={field.key} className={HEAD_CLASS}>
                {field.label}
              </TableHead>
            ))}
            <TableHead className={HEAD_CLASS}>Keywords</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleItems.map((index) => {
            const row = rows[index];
            const isSelected = selectedRows.has(index);
            return (
              <TableRow key={index} data-state={isSelected ? "selected" : undefined}>
                <TableCell className={CELL_CLASS}>
                  <Checkbox
                    className="block"
                    checked={isSelected}
                    onCheckedChange={() => onSelectRow(index)}
                    aria-label={`Select row ${index + 1}`}
                  />
                </TableCell>
                <TableCell className={`${CELL_CLASS} px-3 text-[13px] text-muted-foreground`}>
                  {index + 1}
                </TableCell>
                {IMPORT_FIELDS.map((field) => (
                  <TableCell key={field.key} className={CELL_CLASS}>
                    <EditableCell
                      label={`${field.label}, row ${index + 1}`}
                      value={row[field.key]}
                      problem={problems.get(index)?.find((p) => p.field === field.key)}
                      onChange={(value) => onRowUpdate(index, field.key, value)}
                    />
                  </TableCell>
                ))}
                <TableCell
                  className={`${CELL_CLASS} whitespace-nowrap px-3 text-[13px] text-muted-foreground`}
                >
                  {row.keywords.join(", ")}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </table>
      {hasMore && (
        <div ref={sentinelRef} className="py-3 text-center text-[13px] text-muted-foreground">
          Loading more
        </div>
      )}
    </div>
  );
}
