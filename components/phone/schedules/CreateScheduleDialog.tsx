"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { addDays, format } from "date-fns";
import {
  Email,
  Schedule,
  ScheduleType,
  ScheduleLeadSelection,
  SenderEmail,
  WeekDay,
} from "@/types";
import { requireAccount } from "@/lib/guest/store";
import { parseScheduleDateLocal } from "@/lib/scheduleDates";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/phone/ui/dialog";
import { Button } from "@/components/phone/ui/button";
import { Input } from "@/components/phone/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/phone/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/phone/ui/tabs";
import { FilterChips } from "@/components/phone/shared/FilterChips";
import { NO_CAMPAIGN } from "@/lib/leadStats";
import { joinHour, splitHour } from "@/lib/scheduleText";
import { DaySelector } from "@/components/phone/schedules/DaySelector";
import { CampaignLeadPicker } from "@/components/phone/schedules/CampaignLeadPicker";
import { SenderEmailSelect } from "@/components/phone/sender-emails/SenderEmailSelect";

interface CreateScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  emails: Email[];
  senderEmails: SenderEmail[];
  editingSchedule: Schedule | null;
  onSave: (
    data: Omit<
      Schedule,
      "id" | "user_id" | "created_at" | "updated_at" | "leads_sent" | "last_run_at" | "next_run_at"
    >,
  ) => void;
}

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = ["00", "15", "30", "45"];

function getQuickDates(): { value: string; label: string }[] {
  const today = new Date();
  // Sunday is 0, so on a Sunday the next Monday is also tomorrow.
  const daysToMonday = 8 - (today.getDay() || 7);
  const options = [
    { value: format(today, "yyyy-MM-dd"), label: "Today" },
    { value: format(addDays(today, 1), "yyyy-MM-dd"), label: "Tomorrow" },
  ];
  if (daysToMonday > 1) {
    options.push({
      value: format(addDays(today, daysToMonday), "yyyy-MM-dd"),
      label: "Next Monday",
    });
  }
  return options;
}

export function CreateScheduleDialog({
  open,
  onOpenChange,
  emails,
  senderEmails,
  editingSchedule,
  onSave,
}: CreateScheduleDialogProps) {
  const [name, setName] = useState(editingSchedule?.name ?? "");
  const [type, setType] = useState<ScheduleType>(editingSchedule?.type ?? "one_time");
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>(
    editingSchedule?.scheduled_date
      ? (parseScheduleDateLocal(editingSchedule.scheduled_date) ?? undefined)
      : undefined,
  );
  const [scheduledTime, setScheduledTime] = useState(editingSchedule?.scheduled_time ?? "10:00");
  const [recurringDays, setRecurringDays] = useState<WeekDay[]>(
    editingSchedule?.recurring_days ?? [],
  );
  const [senderEmailId, setSenderEmailId] = useState<string | null>(
    editingSchedule?.sender_email_id ?? null,
  );
  const [selections, setSelections] = useState<ScheduleLeadSelection[]>(
    editingSchedule?.lead_selections ?? [],
  );
  const [leadSearch, setLeadSearch] = useState("");
  const [expandedCampaigns, setExpandedCampaigns] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open && editingSchedule) {
      setName(editingSchedule.name);
      setType(editingSchedule.type);
      setScheduledDate(
        editingSchedule.scheduled_date
          ? (parseScheduleDateLocal(editingSchedule.scheduled_date) ?? undefined)
          : undefined,
      );
      setScheduledTime(editingSchedule.scheduled_time);
      setRecurringDays(editingSchedule.recurring_days);
      setSenderEmailId(editingSchedule.sender_email_id ?? null);
      setSelections(editingSchedule.lead_selections);
    }
  }, [open, editingSchedule]);

  const resetForm = useCallback(() => {
    setName("");
    setType("one_time");
    setScheduledDate(undefined);
    setScheduledTime("10:00");
    setRecurringDays([]);
    setSenderEmailId(null);
    setSelections([]);
    setLeadSearch("");
    setExpandedCampaigns(new Set());
  }, []);

  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!newOpen) resetForm();
      onOpenChange(newOpen);
    },
    [onOpenChange, resetForm],
  );

  const handleToggleExpand = useCallback((campaignName: string) => {
    setExpandedCampaigns((prev) => {
      const next = new Set(prev);
      if (next.has(campaignName)) {
        next.delete(campaignName);
      } else {
        next.add(campaignName);
      }
      return next;
    });
  }, []);

  const totalSelectedLeads = useMemo(() => {
    return selections.reduce((acc, s) => {
      if (s.allLeads) {
        const campaign = emails.filter((e) => (e.campaign_name || NO_CAMPAIGN) === s.campaignName);
        return acc + campaign.length;
      }
      return acc + s.leadIds.length;
    }, 0);
  }, [selections, emails]);

  const isValid = useMemo(() => {
    if (!name.trim()) return false;
    if (selections.length === 0) return false;
    if (type === "one_time" && !scheduledDate) return false;
    if (type === "recurring" && recurringDays.length === 0) return false;
    return true;
  }, [name, selections, type, scheduledDate, recurringDays]);

  const handleSubmit = () => {
    // Checked here and not only in `onSave`, so guests keep what they filled in.
    if (!isValid || !requireAccount()) return;

    onSave({
      name: name.trim(),
      type,
      status: editingSchedule?.status ?? "active",
      scheduled_date:
        type === "one_time" && scheduledDate ? format(scheduledDate, "yyyy-MM-dd") : null,
      scheduled_time: scheduledTime,
      recurring_days: type === "recurring" ? recurringDays : [],
      sender_email_id: senderEmailId,
      lead_selections: selections,
      total_leads: totalSelectedLeads,
    });

    handleOpenChange(false);
  };

  const isEditing = !!editingSchedule;

  const [hour24, minute] = scheduledTime.split(":");
  const { hour12, period } = splitHour(Number(hour24));
  const setHour = (nextHour12: number, nextPeriod: string) => {
    const hour = String(joinHour(nextHour12, nextPeriod)).padStart(2, "0");
    setScheduledTime(`${hour}:${minute}`);
  };

  const dateValue = scheduledDate ? format(scheduledDate, "yyyy-MM-dd") : "";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-6 sm:max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit schedule" : "New schedule"}</DialogTitle>
          <DialogDescription>
            Sends to the chosen leads by itself, once or every week.
          </DialogDescription>
        </DialogHeader>

        <div className="min-w-0 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="schedule-name">Name</Label>
            <Input
              id="schedule-name"
              placeholder="Weekly follow-up"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <Tabs value={type} onValueChange={(value) => setType(value as ScheduleType)}>
            <TabsList className="w-full [&>button]:flex-1">
              <TabsTrigger value="one_time">Once</TabsTrigger>
              <TabsTrigger value="recurring">Every week</TabsTrigger>
            </TabsList>

            <TabsContent value="one_time" className="mt-4 space-y-3">
              <Input
                type="date"
                aria-label="Date"
                value={dateValue}
                min={format(new Date(), "yyyy-MM-dd")}
                onChange={(e) => {
                  const val = e.target.value;
                  setScheduledDate(val ? new Date(val + "T00:00:00") : undefined);
                }}
              />
              <FilterChips
                label="Common dates"
                options={getQuickDates()}
                value={dateValue}
                onChange={(value) => setScheduledDate(new Date(value + "T00:00:00"))}
              />
            </TabsContent>

            <TabsContent value="recurring" className="mt-4">
              <DaySelector selectedDays={recurringDays} onChange={setRecurringDays} />
            </TabsContent>
          </Tabs>

          <div role="group" aria-labelledby="schedule-time" className="space-y-2">
            <Label id="schedule-time">Time</Label>
            <div className="grid grid-cols-3 gap-2 sm:max-w-xs">
              <Select
                value={String(hour12)}
                onValueChange={(value) => setHour(Number(value), period)}
              >
                <SelectTrigger aria-label="Hour">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HOURS.map((hour) => (
                    <SelectItem key={hour} value={String(hour)}>
                      {hour}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={minute}
                onValueChange={(value) => setScheduledTime(`${hour24}:${value}`)}
              >
                <SelectTrigger aria-label="Minutes">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MINUTES.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={period} onValueChange={(value) => setHour(hour12, value)}>
                <SelectTrigger aria-label="AM or PM">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AM">AM</SelectItem>
                  <SelectItem value="PM">PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div role="group" aria-labelledby="schedule-sender" className="space-y-2">
            <Label id="schedule-sender">Sender email</Label>
            <SenderEmailSelect
              senderEmails={senderEmails}
              value={senderEmailId}
              onChange={setSenderEmailId}
            />
          </div>

          <CampaignLeadPicker
            emails={emails}
            selections={selections}
            onChange={setSelections}
            search={leadSearch}
            onSearchChange={setLeadSearch}
            expandedCampaigns={expandedCampaigns}
            onToggleExpand={handleToggleExpand}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid}>
            {isEditing ? "Save" : "Create schedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
