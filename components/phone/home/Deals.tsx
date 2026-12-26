"use client";

import { ErrorMessage } from "@/components/phone/shared/ErrorMessage";
import { MetricStrip } from "@/components/phone/shared/MetricStrip";
import { Panel, Section } from "@/components/phone/shared/Page";
import { usePipelineMetrics } from "@/hooks/usePipelineMetrics";

const currency = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/** What the campaigns are worth, from deals closed in the inbox or in a lead's details. */
export function Deals() {
  const { rows, totals, loading, error } = usePipelineMetrics();

  if (error) return <ErrorMessage message={error} />;
  if (loading) return null;

  if (totals.openDeals + totals.wonDeals + totals.lostDeals === 0) {
    return (
      <Section title="Deals">
        <p className="text-sm text-muted-foreground">
          Close a reply as won or lost in the inbox to see what your campaigns are worth.
        </p>
      </Section>
    );
  }

  return (
    <Section title="Deals" className="space-y-5">
      <MetricStrip
        className="max-sm:grid-cols-2"
        metrics={[
          { label: `${totals.openDeals} open`, value: currency(totals.pipelineValue) },
          { label: `${totals.wonDeals} won`, value: currency(totals.closedWonValue) },
          { label: "Win rate", value: `${totals.winRate}%` },
          { label: "Average deal", value: currency(totals.avgDealSize) },
        ]}
      />
      <Panel>
        {rows.map((row) => (
          <div key={row.campaign_name} className="flex items-center justify-between gap-4 py-3.5">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{row.campaign_name}</span>
              <span className="text-[13px] text-muted-foreground">
                {row.won_deals} won, {row.lost_deals} lost, {row.open_deals} open
              </span>
            </span>

            <span className="shrink-0 text-right">
              {currency(row.closed_won_value)}
              <span className="block text-[13px] text-muted-foreground">
                {currency(row.pipeline_value)} open
              </span>
            </span>
          </div>
        ))}
      </Panel>
    </Section>
  );
}
