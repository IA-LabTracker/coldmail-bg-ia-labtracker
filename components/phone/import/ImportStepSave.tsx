"use client";

import { ImportStatus } from "@/types";
import { Panel } from "@/components/phone/shared/Page";
import { StatusDot } from "@/components/phone/shared/StatusDot";
import { Progress } from "@/components/ui/progress";

interface ImportStepSaveProps {
  status: ImportStatus;
  totalRows: number;
  importedRows: number;
  problemCount: number;
  defaultCampaign: string;
  rowsWithoutCampaign: number;
}

export function ImportStepSave({
  status,
  totalRows,
  importedRows,
  problemCount,
  defaultCampaign,
  rowsWithoutCampaign,
}: ImportStepSaveProps) {
  if (status === "success") {
    return (
      <div className="space-y-5 py-10 text-center">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            {importedRows.toLocaleString()} {importedRows === 1 ? "lead" : "leads"} saved
          </h2>
          <p className="text-muted-foreground">Leads you already had were updated.</p>
        </div>
      </div>
    );
  }

  if (status === "importing") {
    const progress = totalRows > 0 ? Math.round((importedRows / totalRows) * 100) : 0;
    return (
      <div className="space-y-3 py-10">
        <p className="font-semibold">Saving leads</p>
        <Progress value={progress} aria-label="Leads saved" className="h-1.5" />
        <p className="text-sm text-muted-foreground">
          {importedRows.toLocaleString()} of {totalRows.toLocaleString()}
        </p>
      </div>
    );
  }

  const campaign = defaultCampaign.trim();
  const isMissingCampaign = rowsWithoutCampaign > 0 && !campaign;
  const summary = [
    { label: "Leads to save", value: totalRows.toLocaleString() },
    { label: "Details still to check", value: problemCount.toLocaleString() },
    { label: "Without a campaign", value: rowsWithoutCampaign.toLocaleString() },
    { label: "Campaign for those", value: campaign || "None" },
  ];

  return (
    <div className="space-y-4">
      <Panel>
        {summary.map((item) => (
          <div key={item.label} className="flex items-baseline justify-between gap-6 py-3.5">
            <span className="text-muted-foreground">{item.label}</span>
            <span className="min-w-0 truncate font-semibold">{item.value}</span>
          </div>
        ))}
      </Panel>
      {isMissingCampaign && (
        <StatusDot
          tone="warn"
          label="Go back and set a campaign for the leads that have none."
          className="flex [&>span:last-child]:whitespace-normal"
        />
      )}
    </div>
  );
}
