"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { format, subDays, subMonths, subYears, endOfDay, startOfDay } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/phone/ui/button";
import { Calendar } from "@/components/phone/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/phone/ui/popover";

interface DateRangePreset {
  label: string;
  getValue: () => DateRange;
}

const presets: DateRangePreset[] = [
  {
    label: "Today",
    getValue: () => ({ from: startOfDay(new Date()), to: endOfDay(new Date()) }),
  },
  {
    label: "Last 7 days",
    getValue: () => ({ from: startOfDay(subDays(new Date(), 7)), to: endOfDay(new Date()) }),
  },
  {
    label: "Last 15 days",
    getValue: () => ({ from: startOfDay(subDays(new Date(), 15)), to: endOfDay(new Date()) }),
  },
  {
    label: "Last 3 months",
    getValue: () => ({ from: startOfDay(subMonths(new Date(), 3)), to: endOfDay(new Date()) }),
  },
  {
    label: "Last year",
    getValue: () => ({ from: startOfDay(subYears(new Date(), 1)), to: endOfDay(new Date()) }),
  },
];

function describeRange(date: DateRange | undefined): string {
  if (!date?.from) return "Any date";
  if (!date.to) return format(date.from, "MMM d, yyyy");
  const isSameYear = date.from.getFullYear() === date.to.getFullYear();
  const from = format(date.from, isSameYear ? "MMM d" : "MMM d, yyyy");
  return `${from} to ${format(date.to, "MMM d, yyyy")}`;
}

interface DateRangePickerProps {
  date: DateRange | undefined;
  onDateChange: (date: DateRange | undefined) => void;
  className?: string;
}

export function DateRangePicker({ date, onDateChange, className }: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [selecting, setSelecting] = React.useState<"from" | "to">("from");

  // Two months side by side don't fit on a phone.
  const monthCount = open && window.matchMedia("(max-width: 767px)").matches ? 1 : 2;

  const handleDayClick = (day: Date) => {
    if (selecting === "from") {
      onDateChange({ from: startOfDay(day), to: undefined });
      setSelecting("to");
    } else {
      if (date?.from && day < date.from) {
        onDateChange({ from: startOfDay(day), to: undefined });
        setSelecting("to");
      } else {
        onDateChange({ from: date?.from, to: endOfDay(day) });
        setSelecting("from");
      }
    }
  };

  const handlePreset = (preset: DateRangePreset) => {
    onDateChange(preset.getValue());
    setSelecting("from");
  };

  const handleClear = () => {
    onDateChange(undefined);
    setSelecting("from");
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full min-w-0 justify-start text-left font-normal sm:w-60",
              !date && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
            <span className="truncate">{describeRange(date)}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="flex max-h-[var(--radix-popover-content-available-height)] w-auto max-w-[calc(100vw-2rem)] flex-col overflow-y-auto p-0 md:flex-row"
          align="start"
          collisionPadding={16}
        >
          <div className="flex flex-wrap gap-1 border-b p-3 md:block md:space-y-1 md:border-b-0 md:border-r">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePreset(preset)}
                className="block rounded-lg px-3 py-2.5 text-left text-sm hover:bg-accent hover:text-accent-foreground md:w-full md:py-1.5"
              >
                {preset.label}
              </button>
            ))}
            {date?.from && (
              <button
                type="button"
                onClick={handleClear}
                className="block rounded-lg px-3 py-2.5 text-left text-sm text-danger hover:bg-accent md:w-full md:py-1.5"
              >
                Clear
              </button>
            )}
          </div>
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onDayClick={handleDayClick}
            numberOfMonths={monthCount}
            className="mx-auto w-fit md:mx-0 md:w-auto"
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
