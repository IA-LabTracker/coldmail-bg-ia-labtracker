"use client";

import Link from "next/link";
import { Panel, Section } from "@/components/shared/Page";
import { carryDemoTo } from "@/lib/guest/store";
import { CampaignStats, percent } from "@/lib/outreachStats";

const SHOWN = 6;
const COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.4fr)_5rem_6rem_5rem] lg:items-center lg:gap-4";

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
        <div className={`hidden pb-2.5 text-[13px] text-muted-foreground ${COLUMNS}`}>
          <span>Name</span>
          <span>Sent</span>
          <span>Replies</span>
          <span>Reply rate</span>
          <span>Hot leads</span>
        </div>
        {campaigns.slice(0, SHOWN).map((campaign) => (
          <Link
            key={campaign.name}
            href={`/campaigns/${encodeURIComponent(campaign.name)}`}
            onClick={() => carryDemoTo("campaigns")}
            className={`group block space-y-2.5 py-4 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring max-lg:active:opacity-60 lg:space-y-0 lg:py-3.5 lg:text-sm ${COLUMNS}`}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate text-base font-semibold group-hover:lg:text-link lg:text-sm">
                {campaign.name}
              </span>
              <span className="shrink-0 text-[13px] text-muted-foreground lg:hidden">
                {percent(campaign.replied, campaign.sent)} replied
              </span>
            </span>
            <span className="flex items-center gap-3">
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted lg:max-w-28">
                <span
                  className="block h-full rounded-full bg-chart"
                  style={{ width: percent(campaign.sent, campaign.total) }}
                />
              </span>
              <span className="text-[13px] text-muted-foreground lg:text-sm">
                {campaign.sent} of {campaign.total}
              </span>
            </span>
            <span className="max-lg:hidden">{campaign.replied}</span>
            <span className="max-lg:hidden">{percent(campaign.replied, campaign.sent)}</span>
            <span className="max-lg:hidden">{campaign.hot}</span>
          </Link>
        ))}
      </Panel>
    </Section>
  );
}
