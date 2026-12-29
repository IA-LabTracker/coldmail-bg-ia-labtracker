import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { computeNextRunAt, isFutureRun, resolveSelectedEmails } from "@/lib/scheduleLogic";
import { describeTiming, formatTime12h, joinHour, splitHour } from "@/lib/scheduleText";
import type { Schedule, WeekDay } from "@/types";
import { lead } from "./builders";

const recurring = (recurring_days: WeekDay[], scheduled_time = "09:30") => ({
  type: "recurring" as const,
  scheduled_date: null,
  scheduled_time,
  recurring_days,
});

const once = (scheduled_date: string | null, scheduled_time = "14:00") => ({
  type: "one_time" as const,
  scheduled_date,
  scheduled_time,
  recurring_days: [],
});

describe("when a schedule runs next", () => {
  beforeEach(() => {
    // Wednesday, 10:00 in São Paulo.
    vi.useFakeTimers({ now: new Date("2026-03-11T10:00:00-03:00") });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each<[string, WeekDay[], string, string]>([
    ["later today", ["wed"], "10:30", "2026-03-11T10:30:00-03:00"],
    ["next week if the time already passed today", ["wed"], "09:30", "2026-03-18T09:30:00-03:00"],
    ["next week at the exact time of the last run", ["wed"], "10:00", "2026-03-18T10:00:00-03:00"],
    ["the closest of the chosen days", ["mon", "fri"], "09:30", "2026-03-13T09:30:00-03:00"],
    ["across the weekend", ["mon"], "09:30", "2026-03-16T09:30:00-03:00"],
  ])("%s", (_case, days, time, expected) => {
    expect(computeNextRunAt(recurring(days, time))).toBe(new Date(expected).toISOString());
  });

  it("on the day that was picked, in the user's time zone", () => {
    expect(computeNextRunAt(once("2026-03-20"))).toBe("2026-03-20T17:00:00.000Z");
  });

  it("never, without a day or a valid time", () => {
    expect(computeNextRunAt(recurring([]))).toBeNull();
    expect(computeNextRunAt(once(null))).toBeNull();
    expect(computeNextRunAt(once("not a date"))).toBeNull();
    expect(computeNextRunAt(once("2026-03-20", "soon"))).toBeNull();
  });

  it("tells a future run from a past one", () => {
    expect(isFutureRun("2026-03-11T13:00:01.000Z")).toBe(true);
    expect(isFutureRun("2026-03-11T13:00:00.000Z")).toBe(false);
    expect(isFutureRun(null)).toBe(false);
  });
});

describe("who a schedule sends to", () => {
  const emails = [
    lead({ id: "a" }),
    lead({ id: "b" }),
    lead({ id: "c", campaign_name: "Dentists" }),
    lead({ id: "d", campaign_name: "" }),
  ];
  const pick = (campaignName: string, allLeads: boolean, leadIds: string[] = []) =>
    ({ campaignName, allLeads, leadIds }) as Schedule["lead_selections"][number];
  const ids = (...selections: Schedule["lead_selections"]) =>
    resolveSelectedEmails(emails, selections).map(({ id }) => id);

  it("everyone in a campaign, or only the leads picked in it", () => {
    expect(ids(pick("Roofers", true))).toEqual(["a", "b"]);
    expect(ids(pick("Roofers", false, ["b", "c"]))).toEqual(["b"]);
  });

  it("the leads without a campaign", () => {
    expect(ids(pick("No Campaign", true))).toEqual(["d"]);
  });

  it("nobody twice, and nobody from a campaign that is gone", () => {
    expect(ids(pick("Roofers", true), pick("Roofers", false, ["a"]), pick("Gone", true))).toEqual(["a", "b"]);
    expect(ids()).toEqual([]);
  });
});

describe("how a schedule is described", () => {
  const describeIt = (schedule: object) => describeTiming(schedule as Schedule);

  it("names groups of days", () => {
    const weekdays: WeekDay[] = ["mon", "tue", "wed", "thu", "fri"];
    expect(describeIt(recurring(weekdays))).toBe("Weekdays at 9:30 AM");
    expect(describeIt(recurring(["sat", "sun"]))).toBe("Weekends at 9:30 AM");
    expect(describeIt(recurring([...weekdays, "sat", "sun"]))).toBe("Every day at 9:30 AM");
    expect(describeIt(recurring(["mon", "wed"]))).toBe("Mon, Wed at 9:30 AM");
  });

  it("shows the day that was picked, not the one before", () => {
    expect(describeIt(once("2026-03-10"))).toBe("Mar 10, 2026 at 2:00 PM");
    expect(describeIt(once(null))).toBe("No date, 2:00 PM");
  });

  it("converts every hour to 12h and back", () => {
    expect(formatTime12h("00:05")).toBe("12:05 AM");
    expect(formatTime12h("12:00")).toBe("12:00 PM");
    for (let hour = 0; hour < 24; hour++) {
      const { hour12, period } = splitHour(hour);
      expect(joinHour(hour12, period)).toBe(hour);
    }
  });
});
