"use client";

import Link from "next/link";
import { Panel, Section } from "@/components/phone/shared/Page";
import { carryDemoTo } from "@/lib/guest/store";
import { CampaignStats, percent } from "@/lib/outreachStats";

const SHOWN = 6;
export function CampaignSummary({ campaigns }: { campaigns: CampaignStats[] }) {
  if (campaigns.length === 0) return null;

  return (
    <Section
      title="Campaigns"
      aside={
        <Link
          href="/campaigns"
          onClick={() => carryDemoTo("campaigns")}
          className="relative after:absolute after:-inset-3.5 after:content-[''] font-semibold text-link hover:underline"
        >
          See all
        </Link>
      }
    >
      <Panel>
        {campaigns.slice(0, SHOWN).map((campaign) => (
          <Link
            key={campaign.name}
            href={`/campaigns/${encodeURIComponent(campaign.name)}`}
            onClick={() => carryDemoTo("campaigns")}
            className="group block space-y-2.5 py-4 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring active:opacity-60"
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate text-base font-semibold">{campaign.name}</span>
              <span className="shrink-0 text-[13px] text-muted-foreground">
                {percent(campaign.replied, campaign.sent)} replied
              </span>
            </span>
            <span className="flex items-center gap-3">
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-chart"
                  style={{ width: percent(campaign.sent, campaign.total) }}
                />
              </span>
              <span className="text-[13px] text-muted-foreground">
                {campaign.sent} of {campaign.total}
              </span>
            </span>
          </Link>
        ))}
      </Panel>
    </Section>
  );
}
