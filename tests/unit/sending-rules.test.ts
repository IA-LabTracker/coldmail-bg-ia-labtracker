import { afterEach, describe, expect, it, vi } from "vitest";
import { computeWarmupProgress } from "@/hooks/useSenderWarmups";
import { resolveTemplateForSender } from "@/lib/resolveTemplate";
import { classifyDailyLimit, daysToReach } from "@/lib/warmupRecommendations";
import { template, warmup } from "./builders";

describe("warm-up", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  // It starts on Monday, March 9: 2 emails, then 3 more each day, up to 15.
  const on = (date: string, fields = {}) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(`${date}T12:00:00-03:00`));
    return computeWarmupProgress(warmup(fields));
  };

  it("starts low and grows every business day", () => {
    expect(on("2026-03-09")).toMatchObject({ currentDay: 1, todayVolume: 2, daysToTarget: 5 });
    expect(on("2026-03-10")).toMatchObject({ currentDay: 2, todayVolume: 5 });
  });

  it("rests on the weekend, and Monday goes on from Friday", () => {
    expect(on("2026-03-13")).toMatchObject({ currentDay: 5, todayVolume: 14 });
    expect(on("2026-03-14")).toMatchObject({ todayVolume: 0, isRestDay: true });
    expect(on("2026-03-16")).toMatchObject({ currentDay: 6, todayVolume: 15, isRestDay: false });
  });

  it("doesn't rest if it runs every day", () => {
    expect(on("2026-03-14", { business_days_only: false })).toMatchObject({ currentDay: 6, isRestDay: false });
  });

  it("never goes over the daily limit", () => {
    expect(on("2026-06-01")).toMatchObject({ todayVolume: 15, atTarget: true, daysToTarget: 0 });
  });

  it("sends nothing before it starts", () => {
    expect(on("2026-03-09", { started_at: null })).toMatchObject({ currentDay: 0, todayVolume: 0 });
    expect(on("2026-03-06")).toMatchObject({ currentDay: 0, todayVolume: 0 });
  });
});

it("warns about daily limits that hurt a domain", () => {
  const levels = [10, 11, 15, 16, 25, 26].map((limit) => classifyDailyLimit(limit).level);
  expect(levels).toEqual(["safe", "optimal", "optimal", "risky", "risky", "very_risky"]);
});

it("knows how long the ramp takes", () => {
  expect(daysToReach(2, 3, 15)).toBe(5);
  expect(daysToReach(20, 3, 15)).toBe(0);
  expect(daysToReach(2, 0, 15)).toBe(Infinity);
});

describe("which template a mailbox uses", () => {
  const anyone = template({ id: "any" });
  const anyDefault = template({ id: "any-default", is_default: true });
  const resend = template({ id: "resend", platform: "resend" });
  const resendDefault = template({ id: "resend-default", platform: "resend", is_default: true });

  it.each([
    ["its platform's default", "resend", [anyone, anyDefault, resend, resendDefault], "resend-default"],
    ["the general default", "resend", [anyone, anyDefault, resend], "any-default"],
    ["any template of its platform", "resend", [anyone, resend], "resend"],
    ["a general one", "resend", [anyone], "any"],
    ["the general default, without a platform", "none", [resendDefault, anyDefault], "any-default"],
  ])("%s", (_case, platform, templates, expected) => {
    expect(resolveTemplateForSender(platform, templates)?.id).toBe(expected);
  });

  it("none, if every template is for another platform", () => {
    expect(resolveTemplateForSender("outlook", [resendDefault])).toBeNull();
    expect(resolveTemplateForSender("resend", [])).toBeNull();
  });
});
