"use client";

import { useState } from "react";
import { format } from "date-fns";
import { FilterChips } from "@/components/shared/FilterChips";
import { Section } from "@/components/shared/Page";
import { OutreachMetric, WeekStats } from "@/lib/outreachStats";
import { cn } from "@/lib/utils";

const METRICS: { value: OutreachMetric; label: string; unit: string }[] = [
  { value: "replied", label: "Replies", unit: "replies" },
  { value: "sent", label: "Sent", unit: "sent" },
  { value: "opened", label: "Opened", unit: "opened" },
  { value: "bounced", label: "Bounced", unit: "bounced" },
];

/** One bar per week. Pointing at, focusing or tapping a bar shows its number. */
export function WeeklyChart({ weeks }: { weeks: WeekStats[] }) {
  const [metric, setMetric] = useState<OutreachMetric>("replied");
  const [activeIndex, setActiveIndex] = useState(weeks.length - 1);

  const { unit } = METRICS.find((option) => option.value === metric)!;
  const max = Math.max(1, ...weeks.map((week) => week[metric]));
  const active = weeks[activeIndex];

  return (
    <Section
      title="Week by week"
      aside={
        <span aria-live="polite">
          {active[metric]} {active[metric] === 1 && metric === "replied" ? "reply" : unit},{" "}
          {active.label}
        </span>
      }
    >
      <div className="space-y-4 rounded-2xl bg-card p-4 lg:rounded-none lg:bg-transparent lg:p-0">
        <div>
          <div className="flex h-36 items-end border-b border-border lg:h-40">
            {weeks.map((week, index) => (
              <button
                key={week.label}
                type="button"
                aria-label={`${week.label}: ${week[metric]} ${unit}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
                className="flex h-full flex-1 items-end justify-center rounded-t-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "w-6 rounded-t transition-colors",
                    index === activeIndex ? "bg-chart" : "bg-chart-soft",
                  )}
                  style={{ height: `${(week[metric] / max) * 100}%` }}
                />
              </button>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[13px] text-muted-foreground">
            <span>{format(weeks[0].start, "MMM d")}</span>
            <span>Today</span>
          </div>
        </div>
        <FilterChips
          label="What to count"
          options={METRICS}
          value={metric}
          onChange={setMetric}
          className="max-lg:mx-0 max-lg:px-0"
        />
      </div>
    </Section>
  );
}
