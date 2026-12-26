"use client";

import { useState } from "react";
import Link from "next/link";
import { RenameCampaignDialog } from "@/components/phone/campaigns/RenameCampaignDialog";
import { Panel } from "@/components/phone/shared/Page";
import { RowMenu } from "@/components/phone/shared/RowMenu";
import { DropdownMenuItem } from "@/components/phone/ui/dropdown-menu";
import { CampaignGroup, NO_CAMPAIGN, percent } from "@/lib/leadStats";

interface CampaignListProps {
  campaigns: CampaignGroup[];
  onRenamed: () => void;
}

/** One campaign per row. Pressing the row opens the campaign. */
export function CampaignList({ campaigns, onRenamed }: CampaignListProps) {
  const [renaming, setRenaming] = useState("");
  const [renameOpen, setRenameOpen] = useState(false);

  return (
    <div>
      <Panel>
        {campaigns.map((campaign) => (
          <div
            key={campaign.name}
            className="group relative flex flex-wrap items-center gap-x-3 gap-y-3 py-4"
          >
            <div className="min-w-0 flex-1">
              <Link
                href={`/campaigns/${encodeURIComponent(campaign.name)}`}
                className="block truncate text-base font-semibold outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
              >
                {campaign.name}
              </Link>
              <p className="text-[13px] text-muted-foreground">
                {campaign.sent} of {campaign.total} sent
              </p>
            </div>

            {/* On a line of its own, under the name and the rate. */}
            <div className="flex items-center gap-3 order-last basis-full">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-chart"
                  style={{ width: `${percent(campaign.sent, campaign.total)}%` }}
                />
              </div>
            </div>

            <div className="text-right">
              <p className="text-lg font-semibold leading-tight tracking-tight">
                {campaign.replyRate}%
              </p>
              <p className="text-[13px] text-muted-foreground">replied</p>
            </div>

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
