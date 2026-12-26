import { Schedule, WeekDay } from "@/types";
import { formatScheduleDateLocal } from "@/lib/scheduleDates";

const WEEKDAY_LABELS: Record<WeekDay, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

function recurringDays(days: WeekDay[]): string {
  const hasSaturday = days.includes("sat");
  const hasSunday = days.includes("sun");
  if (days.length === 7) return "Every day";
  if (days.length === 5 && !hasSaturday && !hasSunday) return "Weekdays";
  if (days.length === 2 && hasSaturday && hasSunday) return "Weekends";
  return days.map((day) => WEEKDAY_LABELS[day]).join(", ");
}

/** "14:30" -> "2:30 PM" */
export function formatTime12h(time24: string): string {
  const [hour, minute] = time24.split(":");
  const { hour12, period } = splitHour(Number(hour));
  return `${hour12}:${minute} ${period}`;
}

export function splitHour(hour24: number): { hour12: number; period: "AM" | "PM" } {
  return { hour12: hour24 % 12 || 12, period: hour24 >= 12 ? "PM" : "AM" };
}

export function joinHour(hour12: number, period: string): number {
  return (hour12 % 12) + (period === "PM" ? 12 : 0);
}

/** "Weekdays at 9:30 AM" or "Mar 10, 2026 at 2:00 PM" */
export function describeTiming(schedule: Schedule): string {
  const time = formatTime12h(schedule.scheduled_time);
  if (schedule.type === "recurring") return `${recurringDays(schedule.recurring_days)} at ${time}`;
  if (!schedule.scheduled_date) return `No date, ${time}`;

  const date = formatScheduleDateLocal(schedule.scheduled_date, "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${date} at ${time}`;
}

const runFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "Mon, Mar 10, 2:00 PM" */
export function formatRun(isoDate: string): string {
  return runFormat.format(new Date(isoDate));
}
