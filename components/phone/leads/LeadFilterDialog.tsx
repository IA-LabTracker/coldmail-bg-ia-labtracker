"use client";

import { DateRangePicker } from "@/components/phone/ui/date-range-picker";
import { Button } from "@/components/phone/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/phone/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { LeadFilters } from "@/lib/leadFilters";

const INTEREST_OPTIONS = [
  { value: "hot", label: "Hot" },
  { value: "warm", label: "Warm" },
  { value: "cold", label: "Cold" },
];

const STEP_OPTIONS = [
  { value: "first_send", label: "First send" },
  { value: "follow_1", label: "Follow-up 1" },
  { value: "follow_2", label: "Follow-up 2" },
  { value: "follow_3", label: "Follow-up 3" },
  { value: "finished", label: "Finished" },
];

/** Radix doesn't accept an empty value, which is how "any" is stored. */
const ANY = "any";

interface LeadFilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: LeadFilters;
  onChange: (patch: Partial<LeadFilters>) => void;
  /** Leave out where every lead is from the same campaign. */
  campaignNames?: string[];
  resultCount: number;
}

export function LeadFilterDialog({
  open,
  onOpenChange,
  filters,
  onChange,
  campaignNames,
  resultCount,
}: LeadFilterDialogProps) {
  const clear = () =>
    onChange({ classification: "", clientStep: "", campaign: "", dateRange: undefined });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="max-w-md gap-5">
        <DialogHeader>
          <DialogTitle>Filter leads</DialogTitle>
        </DialogHeader>

        <FilterSelect
          id="filter-interest"
          label="Interest"
          value={filters.classification}
          options={INTEREST_OPTIONS}
          onChange={(classification) => onChange({ classification })}
        />
        <FilterSelect
          id="filter-step"
          label="Step"
          value={filters.clientStep}
          options={STEP_OPTIONS}
          onChange={(clientStep) => onChange({ clientStep })}
        />
        {campaignNames && (
          <FilterSelect
            id="filter-campaign"
            label="Campaign"
            value={filters.campaign}
            options={campaignNames.map((name) => ({ value: name, label: name }))}
            onChange={(campaign) => onChange({ campaign })}
          />
        )}
        <div className="space-y-2">
          <Label>Added on</Label>
          <DateRangePicker
            date={filters.dateRange}
            onDateChange={(dateRange) => onChange({ dateRange })}
          />
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={clear}>
            Clear
          </Button>
          <Button className="flex-1" onClick={() => onOpenChange(false)}>
            Show {resultCount} {resultCount === 1 ? "lead" : "leads"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface FilterSelectProps {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

function FilterSelect({ id, label, value, options, onChange }: FilterSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value || ANY} onValueChange={(next) => onChange(next === ANY ? "" : next)}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
