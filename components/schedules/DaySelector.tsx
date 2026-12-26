"use client";

import { WeekDay } from "@/types";
import { FilterChips } from "@/components/shared/FilterChips";
import { cn } from "@/lib/utils";

const DAYS: { value: WeekDay; label: string }[] = [
  { value: "mon", label: "Monday" },
  { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" },
  { value: "thu", label: "Thursday" },
  { value: "fri", label: "Friday" },
  { value: "sat", label: "Saturday" },
  { value: "sun", label: "Sunday" },
];

const PRESETS: { value: string; label: string; days: WeekDay[] }[] = [
  { value: "weekdays", label: "Weekdays", days: ["mon", "tue", "wed", "thu", "fri"] },
  { value: "weekends", label: "Weekends", days: ["sat", "sun"] },
  { value: "mon-wed-fri", label: "Mon, Wed, Fri", days: ["mon", "wed", "fri"] },
  { value: "tue-thu", label: "Tue, Thu", days: ["tue", "thu"] },
  { value: "all", label: "Every day", days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] },
];

interface DaySelectorProps {
  selectedDays: WeekDay[];
  onChange: (days: WeekDay[]) => void;
}

export function DaySelector({ selectedDays, onChange }: DaySelectorProps) {
  const activePreset = PRESETS.find(
    ({ days }) =>
      days.length === selectedDays.length && days.every((day) => selectedDays.includes(day)),
  );

  const toggleDay = (day: WeekDay) => {
    if (selectedDays.includes(day)) {
      onChange(selectedDays.filter((d) => d !== day));
    } else {
      onChange([...selectedDays, day]);
    }
  };

  /** Pressing the preset in use clears it. */
  const applyPreset = (value: string) => {
    const preset = PRESETS.find((p) => p.value === value);
    onChange(!preset || preset === activePreset ? [] : preset.days);
  };

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Days" className="grid grid-cols-7 gap-1.5">
        {DAYS.map((day) => {
          const isSelected = selectedDays.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-label={day.label}
              aria-pressed={isSelected}
              onClick={() => toggleDay(day.value)}
              className={cn(
                "h-11 rounded-lg text-sm font-medium transition-colors lg:h-10",
                isSelected ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70",
              )}
            >
              {day.label.charAt(0)}
            </button>
          );
        })}
      </div>

      <FilterChips
        label="Common choices"
        options={PRESETS}
        value={activePreset?.value ?? ""}
        onChange={applyPreset}
      />
    </div>
  );
}
