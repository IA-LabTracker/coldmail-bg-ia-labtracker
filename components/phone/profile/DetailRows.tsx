import { Panel } from "@/components/phone/shared/Page";

export interface DetailRow {
  label: string;
  /** Rows without a value are left out. */
  value: React.ReactNode;
}

export function DetailRows({ rows }: { rows: DetailRow[] }) {
  return (
    <Panel>
      {rows
        .filter((row) => row.value)
        .map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-6 py-3.5">
            <span className="shrink-0 text-muted-foreground">{row.label}</span>
            <span className="min-w-0 break-words text-right font-medium">{row.value}</span>
          </div>
        ))}
    </Panel>
  );
}
