"use client";

import { useState } from "react";
import { SelectionBar } from "@/components/phone/shared/SelectionBar";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";

/** Not a campaign: switches the list for a text field. */
const NEW_CAMPAIGN = "__new__";

interface CampaignAssignBarProps {
  selectedCount: number;
  campaignSuggestions: string[];
  onAssign: (campaignName: string) => void;
  onClearSelection: () => void;
}

export function CampaignAssignBar({
  selectedCount,
  campaignSuggestions,
  onAssign,
  onClearSelection,
}: CampaignAssignBarProps) {
  const [campaign, setCampaign] = useState("");
  const [isNew, setIsNew] = useState(campaignSuggestions.length === 0);

  const switchTo = (next: boolean) => {
    setIsNew(next);
    setCampaign("");
  };

  const assign = () => {
    if (campaign.trim()) onAssign(campaign.trim());
  };

  return (
    <SelectionBar label={`${selectedCount} ${selectedCount === 1 ? "row" : "rows"} selected`}>
      {isNew ? (
        <Input
          autoFocus
          aria-label="New campaign name"
          placeholder="New campaign name"
          value={campaign}
          onChange={(event) => setCampaign(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && assign()}
          className="max-sm:basis-full sm:w-56"
        />
      ) : (
        <Select
          value={campaign}
          onValueChange={(value) => (value === NEW_CAMPAIGN ? switchTo(true) : setCampaign(value))}
        >
          <SelectTrigger aria-label="Campaign" className="max-sm:basis-full sm:w-56">
            <SelectValue placeholder="Choose a campaign" />
          </SelectTrigger>
          <SelectContent>
            {campaignSuggestions.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
            <SelectItem value={NEW_CAMPAIGN}>New campaign</SelectItem>
          </SelectContent>
        </Select>
      )}
      <Button size="sm" onClick={assign} disabled={!campaign.trim()}>
        Set campaign
      </Button>
      {isNew && campaignSuggestions.length > 0 && (
        <Button variant="ghost" size="sm" onClick={() => switchTo(false)}>
          Back to list
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={onClearSelection}
      >
        Clear
      </Button>
    </SelectionBar>
  );
}
