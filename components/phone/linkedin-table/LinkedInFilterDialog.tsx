"use client";

import { Button } from "@/components/phone/ui/button";
import { DateRangePicker } from "@/components/phone/ui/date-range-picker";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/phone/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { LinkedInFilters } from "@/lib/linkedInFilters";

/** Radix doesn't accept an empty value, which is how "any" is stored. */
const ANY = "any";

interface LinkedInFilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: LinkedInFilters;
  onChange: (patch: Partial<LinkedInFilters>) => void;
  resultCount: number;
}

export function LinkedInFilterDialog({
  open,
  onOpenChange,
  filters,
  onChange,
  resultCount,
}: LinkedInFilterDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="max-w-md gap-5">
        <DialogHeader>
          <DialogTitle>Filter people</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="linkedin-interest">Interest</Label>
          <Select
            value={filters.classification || ANY}
            onValueChange={(value) => onChange({ classification: value === ANY ? "" : value })}
          >
            <SelectTrigger id="linkedin-interest">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>Any</SelectItem>
              <SelectItem value="hot">Hot</SelectItem>
              <SelectItem value="warm">Warm</SelectItem>
              <SelectItem value="cold">Cold</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Added on</Label>
          <DateRangePicker
            date={filters.dateRange}
            onDateChange={(dateRange) => onChange({ dateRange })}
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onChange({ classification: "", dateRange: undefined })}
          >
            Clear
          </Button>
          <Button className="flex-1" onClick={() => onOpenChange(false)}>
            Show {resultCount} {resultCount === 1 ? "person" : "people"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
