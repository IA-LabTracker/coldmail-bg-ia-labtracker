"use client";

import { useMemo } from "react";
import { ChevronRight } from "lucide-react";
import { Email, ScheduleLeadSelection } from "@/types";
import { Checkbox } from "@/components/phone/ui/checkbox";
import { Input } from "@/components/phone/ui/input";
import { NO_CAMPAIGN } from "@/lib/leadStats";
import { cn } from "@/lib/utils";

interface CampaignWithLeads {
  campaignName: string;
  leads: Email[];
}

interface CampaignLeadPickerProps {
  emails: Email[];
  selections: ScheduleLeadSelection[];
  onChange: (selections: ScheduleLeadSelection[]) => void;
  search: string;
  onSearchChange: (value: string) => void;
  expandedCampaigns: Set<string>;
  onToggleExpand: (campaignName: string) => void;
}

function groupByCampaign(emails: Email[]): CampaignWithLeads[] {
  const groups = new Map<string, Email[]>();
  for (const email of emails) {
    const name = email.campaign_name || NO_CAMPAIGN;
    const existing = groups.get(name);
    if (existing) {
      existing.push(email);
    } else {
      groups.set(name, [email]);
    }
  }
  return Array.from(groups.entries())
    .map(([campaignName, leads]) => ({ campaignName, leads }))
    .sort((a, b) => a.campaignName.localeCompare(b.campaignName));
}

export function CampaignLeadPicker({
  emails,
  selections,
  onChange,
  search,
  onSearchChange,
  expandedCampaigns,
  onToggleExpand,
}: CampaignLeadPickerProps) {
  const campaigns = useMemo(() => {
    const grouped = groupByCampaign(emails);
    if (!search) return grouped;
    const lower = search.toLowerCase();
    return grouped
      .map((c) => ({
        ...c,
        leads: c.leads.filter(
          (l) =>
            l.email.toLowerCase().includes(lower) ||
            (l.lead_name && l.lead_name.toLowerCase().includes(lower)) ||
            l.company.toLowerCase().includes(lower) ||
            c.campaignName.toLowerCase().includes(lower),
        ),
      }))
      .filter((c) => c.leads.length > 0);
  }, [emails, search]);

  /** Every lead of each campaign, including the ones the search is hiding. */
  const allLeadIds = useMemo(
    () => new Map(groupByCampaign(emails).map((c) => [c.campaignName, c.leads.map((l) => l.id)])),
    [emails],
  );

  const selectedIds = useMemo(
    () =>
      new Map(
        selections.map((s) => [
          s.campaignName,
          new Set(s.allLeads ? allLeadIds.get(s.campaignName) : s.leadIds),
        ]),
      ),
    [selections, allLeadIds],
  );

  const setCampaignSelection = (campaignName: string, ids: Set<string>) => {
    const others = selections.filter((s) => s.campaignName !== campaignName);
    if (ids.size === 0) {
      onChange(others);
      return;
    }
    const allLeads = ids.size === allLeadIds.get(campaignName)?.length;
    onChange([...others, { campaignName, leadIds: Array.from(ids), allLeads }]);
  };

  /** Ticks or clears the leads on screen and keeps the choice made for the hidden ones. */
  const toggleCampaign = (campaign: CampaignWithLeads, isFullySelected: boolean) => {
    const ids = new Set(selectedIds.get(campaign.campaignName));
    for (const lead of campaign.leads) {
      if (isFullySelected) ids.delete(lead.id);
      else ids.add(lead.id);
    }
    setCampaignSelection(campaign.campaignName, ids);
  };

  const toggleLead = (campaignName: string, leadId: string) => {
    const ids = new Set(selectedIds.get(campaignName));
    if (!ids.delete(leadId)) ids.add(leadId);
    setCampaignSelection(campaignName, ids);
  };

  const totalSelected = Array.from(selectedIds.values()).reduce((acc, ids) => acc + ids.size, 0);

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="schedule-lead-search" className="text-sm font-medium">
          Leads
        </label>
        <span aria-live="polite" className="text-[13px] text-muted-foreground">
          {totalSelected} selected
        </span>
      </div>

      <Input
        id="schedule-lead-search"
        type="search"
        placeholder="Search campaigns or leads"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <div className="max-h-72 overflow-y-auto">
        {campaigns.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {emails.length > 0 ? "Nothing matches" : "No leads yet"}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {campaigns.map((campaign) => {
              const isExpanded = expandedCampaigns.has(campaign.campaignName);
              const selected = selectedIds.get(campaign.campaignName);
              const isFullySelected = !!selected && campaign.leads.every((l) => selected.has(l.id));
              const isPartial = !!selected?.size && !isFullySelected;

              return (
                <li key={campaign.campaignName}>
                  <div className="flex items-center gap-3 px-1">
                    <Checkbox
                      checked={isPartial ? "indeterminate" : isFullySelected}
                      onCheckedChange={() => toggleCampaign(campaign, isFullySelected)}
                      aria-label={`Select every lead of ${campaign.campaignName}`}
                    />
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => onToggleExpand(campaign.campaignName)}
                      className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {campaign.campaignName}
                      </span>
                      <span className="text-muted-foreground">
                        {selected?.size
                          ? `${selected.size} of ${allLeadIds.get(campaign.campaignName)?.length}`
                          : campaign.leads.length}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                          isExpanded && "rotate-90",
                        )}
                      />
                    </button>
                  </div>

                  {isExpanded && (
                    <ul className="pb-2 pl-8">
                      {campaign.leads.map((lead) => (
                        <li key={lead.id}>
                          <label className="flex min-h-11 cursor-pointer items-center gap-3 px-1 py-1.5">
                            <Checkbox
                              checked={!!selected?.has(lead.id)}
                              onCheckedChange={() => toggleLead(campaign.campaignName, lead.id)}
                            />
                            <span className="min-w-0 flex-1 text-sm">
                              <span className="block truncate">{lead.lead_name || lead.email}</span>
                              <span className="block truncate text-[13px] text-muted-foreground">
                                {lead.company}
                              </span>
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
