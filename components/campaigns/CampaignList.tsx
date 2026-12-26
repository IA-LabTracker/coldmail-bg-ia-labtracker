"use client";

import { useState } from "react";
import Link from "next/link";
import { RenameCampaignDialog } from "@/components/campaigns/RenameCampaignDialog";
import { Panel } from "@/components/shared/Page";
import { RowMenu } from "@/components/shared/RowMenu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { CampaignGroup, NO_CAMPAIGN, percent } from "@/lib/leadStats";
import { cn } from "@/lib/utils";

interface CampaignListProps {
  campaigns: CampaignGroup[];
  onRenamed: () => void;
}

const COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.4fr)_5rem_5.5rem_5rem_2.25rem] lg:gap-6";

const startDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** One campaign per row. Pressing the row opens the campaign. */
export function CampaignList({ campaigns, onRenamed }: CampaignListProps) {
  const [renaming, setRenaming] = useState("");
  const [renameOpen, setRenameOpen] = useState(false);

  return (
    <div>
      <div
        aria-hidden
        className={cn(
          "hidden border-b border-border py-2.5 text-[13px] text-muted-foreground",
          COLUMNS,
        )}
      >
        <span>Name</span>
        <span>Sent</span>
        <span>Replies</span>
        <span>Reply rate</span>
        <span>Hot leads</span>
      </div>
      <Panel>
        {campaigns.map((campaign) => (
          <div
            key={campaign.name}
            className={cn(
              "group relative flex flex-wrap items-center gap-x-3 gap-y-3 py-4 lg:py-3",
              COLUMNS,
            )}
          >
            <div className="min-w-0 flex-1">
              <Link
                href={`/campaigns/${encodeURIComponent(campaign.name)}`}
                className="block truncate text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:lg:text-link lg:text-sm"
              >
                {campaign.name}
              </Link>
              <p className="text-[13px] text-muted-foreground lg:hidden">
                {campaign.sent} of {campaign.total} sent
              </p>
              {campaign.createdAt > 0 && (
                <p className="text-[13px] text-muted-foreground max-lg:hidden">
                  Since {startDate.format(campaign.createdAt)}
                </p>
              )}
            </div>

            {/* Below `lg` the bar takes a line of its own, under the name and the rate. */}
            <div className="flex items-center gap-3 max-lg:order-last max-lg:basis-full">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-chart"
                  style={{ width: `${percent(campaign.sent, campaign.total)}%` }}
                />
              </div>
              <span className="w-20 shrink-0 text-sm text-muted-foreground max-lg:hidden">
                {campaign.sent} of {campaign.total}
              </span>
            </div>

            <span className="text-sm max-lg:hidden">{campaign.replied}</span>
            <div className="text-right lg:text-left">
              <p className="text-lg font-semibold leading-tight tracking-tight lg:text-sm lg:font-normal lg:tracking-normal">
                {campaign.replyRate}%
              </p>
              <p className="text-[13px] text-muted-foreground lg:hidden">replied</p>
            </div>
            <span className="text-sm max-lg:hidden">{campaign.hot}</span>

            <RowMenu label={`Options for ${campaign.name}`}>
              <DropdownMenuItem
                onSelect={() => {
                  setRenaming(campaign.name);
                  setRenameOpen(true);
                }}
              >
                {campaign.name === NO_CAMPAIGN ? "Name this campaign" : "Rename"}
              </DropdownMenuItem>
            </RowMenu>
          </div>
        ))}
      </Panel>

      <RenameCampaignDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        currentName={renaming}
        onRenamed={onRenamed}
      />
    </div>
  );
}
