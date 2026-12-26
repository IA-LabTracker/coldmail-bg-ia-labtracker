"use client";

import { useMemo, useState } from "react";
import { ImportRow, ImportValidation } from "@/types";
import { EditRowDialog } from "@/components/import/EditRowDialog";
import { ImportList } from "@/components/import/ImportList";
import { ImportTable } from "@/components/import/ImportTable";
import { ImportField } from "@/components/import/importFields";
import { FilterChips } from "@/components/shared/FilterChips";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type View = "all" | "problems" | "no-campaign";

interface ImportStepReviewProps {
  rows: ImportRow[];
  validations: ImportValidation[];
  totalRawRows: number;
  filteredOutRows: number;
  defaultCampaign: string;
  onDefaultCampaignChange: (value: string) => void;
  selectedRows: Set<number>;
  onSelectRow: (rowIndex: number) => void;
  /** Selects these rows, or clears them if all of them already are. */
  onSelectAll: (rowIndexes: number[]) => void;
  onClearSelection: () => void;
  onRowUpdate: (rowIndex: number, field: ImportField, value: string) => void;
}

export function ImportStepReview({
  rows,
  validations,
  totalRawRows,
  filteredOutRows,
  defaultCampaign,
  onDefaultCampaignChange,
  selectedRows,
  onSelectRow,
  onSelectAll,
  onClearSelection,
  onRowUpdate,
}: ImportStepReviewProps) {
  const [view, setView] = useState<View>("all");
  const [wantsToSelect, setWantsToSelect] = useState(false);
  const [editingRow, setEditingRow] = useState<number | null>(null);

  // Rows may already be selected when the window shrinks from the table to the list.
  const isSelecting = wantsToSelect || selectedRows.size > 0;

  const problems = useMemo(() => {
    const byRow = new Map<number, ImportValidation[]>();
    for (const validation of validations) {
      const rowProblems = byRow.get(validation.rowIndex);
      if (rowProblems) rowProblems.push(validation);
      else byRow.set(validation.rowIndex, [validation]);
    }
    return byRow;
  }, [validations]);

  // Depends only on how many rows there are, so an edit doesn't send the list back to the top.
  const allIndexes = useMemo(
    () => Array.from({ length: rows.length }, (_, index) => index),
    [rows.length],
  );
  const problemIndexes = useMemo(
    () => allIndexes.filter((index) => problems.has(index)),
    [allIndexes, problems],
  );
  const noCampaignIndexes = useMemo(
    () => allIndexes.filter((index) => !rows[index]?.campaign_name?.trim()),
    [allIndexes, rows],
  );

  const indexesByView: Record<View, number[]> = {
    all: allIndexes,
    problems: problemIndexes,
    "no-campaign": noCampaignIndexes,
  };
  const views: { value: View; label: string }[] = [
    { value: "all", label: "All" },
    { value: "problems", label: "To check" },
    { value: "no-campaign", label: "No campaign" },
  ];
  const indexes = indexesByView[view];

  const selectedInView = indexes.filter((index) => selectedRows.has(index)).length;
  const listProps = {
    rows,
    indexes,
    problems,
    selectedRows,
    selectAllState:
      selectedInView > 0 && (selectedInView === indexes.length || ("indeterminate" as const)),
    onSelectAll: () => onSelectAll(indexes),
    onSelectRow,
  };

  return (
    <div className="space-y-6">
      <MetricStrip
        className="grid-cols-4 sm:grid-cols-4"
        metrics={[
          { label: "In the file", value: totalRawRows.toLocaleString() },
          { label: "Skipped", value: filteredOutRows.toLocaleString() },
          { label: "Ready", value: rows.length.toLocaleString() },
          { label: "To check", value: problems.size.toLocaleString() },
        ]}
      />

      {(noCampaignIndexes.length > 0 || defaultCampaign) && (
        <div className="space-y-2 sm:max-w-md">
          <Label htmlFor="default-campaign">Campaign for leads without one</Label>
          <Input
            id="default-campaign"
            placeholder="US tech companies"
            value={defaultCampaign}
            onChange={(event) => onDefaultCampaignChange(event.target.value)}
          />
          <p className="text-[13px] text-muted-foreground">
            {noCampaignIndexes.length} of {rows.length} have none. You can also select rows below
            and set it for those.
          </p>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <FilterChips
            label="Rows"
            className="min-w-0 flex-1 max-lg:mr-0 max-lg:pr-2"
            options={views
              .map((option) => ({ ...option, count: indexesByView[option.value].length }))
              .filter((option) => option.value === "all" || option.value === view || option.count)}
            value={view}
            onChange={setView}
          />
          <Button
            variant="ghost"
            className="px-2 text-link lg:hidden"
            onClick={() => {
              if (isSelecting) onClearSelection();
              setWantsToSelect(!isSelecting);
            }}
          >
            {isSelecting ? "Done" : "Select"}
          </Button>
        </div>

        {indexes.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Nothing left here.</p>
        ) : (
          <>
            <div className="lg:hidden">
              <ImportList {...listProps} isSelecting={isSelecting} onOpen={setEditingRow} />
            </div>
            <div className="max-lg:hidden">
              <ImportTable {...listProps} onRowUpdate={onRowUpdate} />
              <p className="mt-2 text-[13px] text-muted-foreground">Click a cell to edit it.</p>
            </div>
          </>
        )}
      </div>

      {editingRow !== null && (
        <EditRowDialog
          row={rows[editingRow]}
          rowNumber={editingRow + 1}
          problems={problems.get(editingRow) ?? []}
          onChange={(field, value) => onRowUpdate(editingRow, field, value)}
          onClose={() => setEditingRow(null)}
        />
      )}
    </div>
  );
}
