import { describe, expect, it } from "vitest";
import {
  assignPlatforms,
  buildDispatches,
  groupSendersByPlatform,
  uniqueByAddress,
} from "@/lib/dispatch";
import { lead, sender } from "./builders";

const leads = (count: number) => Array.from({ length: count }, (_, i) => lead({ id: `l${i + 1}` }));

/** "resend/a: l1 l3", one line per mailbox. */
const summary = (...args: Parameters<typeof buildDispatches>) =>
  buildDispatches(...args).map(
    ({ platform, sender_email, emails }) =>
      `${platform}/${sender_email.id}: ${emails.map(({ id }) => id).join(" ")}`,
  );

describe("splitting the leads between the mailboxes", () => {
  it("only uses active mailboxes that have a platform, the largest group first", () => {
    const groups = groupSendersByPlatform([
      sender({ id: "a", platform: "zapmail" }),
      sender({ id: "b", platform: "resend" }),
      sender({ id: "c", platform: "resend" }),
      sender({ id: "paused", platform: "resend", status: "inactive" as never }),
      sender({ id: "unset", platform: "none" }),
    ]);
    expect(groups.map(({ platform, senders }) => [platform, senders.map(({ id }) => id)])).toEqual([
      ["resend", ["b", "c"]],
      ["zapmail", ["a"]],
    ]);
  });

  it("sends every lead exactly once, taking turns", () => {
    const all = leads(5);
    const groups = groupSendersByPlatform([
      sender({ id: "a", platform: "resend" }),
      sender({ id: "b", platform: "resend" }),
      sender({ id: "c", platform: "zapmail" }),
    ]);
    const assigned = assignPlatforms(all, ["resend", "zapmail"], {});

    expect(summary(all, assigned, groups)).toEqual([
      "resend/a: l1 l5",
      "resend/b: l3",
      "zapmail/c: l2 l4",
    ]);
  });

  it("respects the platform chosen for a lead, unless it has no mailbox", () => {
    const assigned = assignPlatforms(leads(2), ["resend", "zapmail"], { l1: "zapmail", l2: "outlook" });
    expect(Object.fromEntries(assigned)).toEqual({ l1: "zapmail", l2: "zapmail" });
  });

  it("leaves out the mailboxes with nothing to send", () => {
    const [one] = leads(1);
    const groups = groupSendersByPlatform([sender({ id: "a" }), sender({ id: "b" })]);
    expect(summary([one], assignPlatforms([one], ["resend"], {}), groups)).toEqual(["resend/a: l1"]);
  });

  it("sends nothing without a mailbox", () => {
    expect(assignPlatforms(leads(2), [], {}).size).toBe(0);
  });
});

it("someone in two campaigns gets one email", () => {
  const twice = [lead({ id: "a", email: "Ana@acme.com" }), lead({ id: "b", email: "ana@acme.com" })];
  expect(uniqueByAddress(twice).map(({ id }) => id)).toEqual(["a"]);
});
