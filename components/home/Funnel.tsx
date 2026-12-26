import { Section } from "@/components/shared/Page";
import { StatusDot } from "@/components/shared/StatusDot";
import { OutreachStats, percent } from "@/lib/outreachStats";

/** How many leads get from being found to being a hot lead. */
export function Funnel({ stats }: { stats: OutreachStats }) {
  const steps = [
    { label: "Found", value: stats.total },
    { label: "Sent", value: stats.sent },
    { label: "Opened", value: stats.opened },
    { label: "Replied", value: stats.replied },
    { label: "Hot", value: stats.hot },
  ];

  return (
    <Section title="From found to hot">
      <div className="space-y-5 rounded-2xl bg-card p-4 lg:rounded-none lg:bg-transparent lg:p-0">
        <ul className="space-y-3">
          {steps.map((step) => (
            <li
              key={step.label}
              className="grid grid-cols-[4rem_1fr_2.5rem_2.75rem] items-center gap-3 text-sm"
            >
              <span className="text-muted-foreground">{step.label}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-chart"
                  style={{ width: percent(step.value, stats.total) }}
                />
              </span>
              <span className="text-right tabular-nums">{step.value.toLocaleString("en-US")}</span>
              <span className="text-right tabular-nums text-muted-foreground">
                {percent(step.value, stats.total)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <StatusDot tone="bad" label={`${stats.hot} hot`} />
          <StatusDot tone="warn" label={`${stats.warm} warm`} />
          <StatusDot tone="info" label={`${stats.cold} cold`} />
        </div>
      </div>
    </Section>
  );
}
