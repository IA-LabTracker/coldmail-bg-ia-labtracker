"use client";

import { useMemo, useState } from "react";
import { DateRange } from "react-day-picker";
import { Megaphone, Search } from "lucide-react";
import { Email } from "@/types";
import { CampaignList } from "@/components/campaigns/CampaignList";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { MetricStrip } from "@/components/shared/MetricStrip";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NO_LEAD_FILTERS, filterLeads } from "@/lib/leadFilters";
import { CampaignGroup, computeLeadStats, groupByCampaign, percent } from "@/lib/leadStats";

type SortKey = "recent" | "emails" | "replies" | "rate";

const SORT_OPTIONS: Record<SortKey, { label: string; value: (campaign: CampaignGroup) => number }> =
  {
    recent: { label: "Newest first", value: (campaign) => campaign.createdAt },
    emails: { label: "Most leads", value: (campaign) => campaign.total },
    replies: { label: "Most replies", value: (campaign) => campaign.replied },
    rate: { label: "Best reply rate", value: (campaign) => campaign.replyRate },
  };

interface CampaignResultsProps {
  emails: Email[];
  onRefresh: () => void;
}

export function CampaignResults({ emails, onRefresh }: CampaignResultsProps) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("recent");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const leads = useMemo(
    () => filterLeads(emails, { ...NO_LEAD_FILTERS, dateRange }).leads,
    [emails, dateRange],
  );
  const stats = useMemo(() => computeLeadStats(leads), [leads]);
  const campaigns = useMemo(() => groupByCampaign(leads), [leads]);

  const visibleCampaigns = useMemo(() => {
    const query = search.trim().toLowerCase();
    const { value } = SORT_OPTIONS[sortBy];
    return campaigns
      .filter((campaign) => campaign.name.toLowerCase().includes(query))
      .sort((a, b) => value(b) - value(a));
  }, [campaigns, search, sortBy]);

  return (
    <div className="space-y-6 lg:space-y-8">
      <MetricStrip
        className="grid-cols-3 sm:grid-cols-6"
        metrics={[
          { label: "Campaigns", value: campaigns.length },
          { label: "Leads", value: stats.total.toLocaleString("en-US") },
          { label: "Sent", value: stats.sent.toLocaleString("en-US") },
          { label: "Opened", value: `${percent(stats.opened, stats.sent)}%` },
          { label: "Replied", value: `${percent(stats.replied, stats.sent)}%` },
          { label: "Hot leads", value: stats.hot },
        ]}
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
          <div className="relative w-full lg:w-auto lg:max-w-72 lg:flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search campaigns"
              placeholder="Search campaigns"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-10"
            />
          </div>
          <DateRangePicker
            date={dateRange}
            onDateChange={setDateRange}
            className="min-w-0 flex-1 lg:flex-none"
          />
          <div className="min-w-0 flex-1 lg:ml-auto lg:w-44 lg:flex-none">
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortKey)}>
              <SelectTrigger aria-label="Sort campaigns">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SORT_OPTIONS).map(([value, { label }]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {visibleCampaigns.length > 0 ? (
          <CampaignList campaigns={visibleCampaigns} onRenamed={onRefresh} />
        ) : (
          <EmptyTable
            icon={Megaphone}
            title={emails.length > 0 ? "No campaign matches" : "No campaigns yet"}
            description={
              emails.length > 0
                ? "Try another name or date."
                : "Import leads or run a search to create the first one."
            }
          />
        )}
      </div>
    </div>
  );
}
