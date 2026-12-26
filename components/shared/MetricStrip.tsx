import { cn } from "@/lib/utils";

export interface Metric {
  label: string;
  value: React.ReactNode;
}

/** The numbers of a screen in one line, without a card around each. */
export function MetricStrip({ metrics, className }: { metrics: Metric[]; className?: string }) {
  return (
    <dl
      className={cn(
        "grid gap-x-4 gap-y-5 sm:grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))]",
        metrics.length > 4 ? "grid-cols-3" : "grid-cols-4",
        className,
      )}
    >
      {metrics.map((metric) => (
        <div key={metric.label} className="flex min-w-0 flex-col-reverse justify-end">
          <dt className="text-[13px] text-muted-foreground lg:text-sm">{metric.label}</dt>
          <dd className="truncate text-[22px] font-semibold leading-tight tracking-[-0.02em] lg:text-[26px]">
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
