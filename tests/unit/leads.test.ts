import { describe, expect, it, vi } from "vitest";
import { filterLeads, NO_LEAD_FILTERS } from "@/lib/leadFilters";
import { computeLeadStats, groupByCampaign, inCampaign, percent } from "@/lib/leadStats";
import { computeOutreachStats } from "@/lib/outreachStats";
import { lead } from "./builders";

const EVERY_STATUS = ["researched", "scheduled", "sent", "opened", "replied", "bounced"] as const;

describe("the numbers of a list of leads", () => {
  it("counts a reply as sent and opened too", () => {
    const stats = computeLeadStats(EVERY_STATUS.map((status) => lead({ status })));
    expect(stats).toMatchObject({ total: 6, sent: 4, opened: 2, replied: 1, bounced: 1 });
  });

  it("is zero, not an error, when nothing was sent", () => {
    expect(percent(0, 0)).toBe(0);
    expect(percent(1, 3)).toBe(33);
  });

  it("puts leads without a campaign in a group of their own", () => {
    const groups = groupByCampaign([
      lead({ status: "sent", created_at: "2026-03-10T00:00:00Z" }),
      lead({ status: "replied", created_at: "2026-03-01T00:00:00Z" }),
      lead({ campaign_name: "" }),
      lead({ campaign_name: null as never }),
    ]);
    expect(groups).toMatchObject([
      { name: "Roofers", total: 2, replyRate: 50, createdAt: Date.parse("2026-03-01T00:00:00Z") },
      { name: "No Campaign", total: 2, replyRate: 0 },
    ]);
  });

  it("asks the database for the same group", () => {
    const query = { eq: vi.fn(), or: vi.fn() };
    inCampaign(query, "Roofers");
    expect(query.eq).toHaveBeenCalledWith("campaign_name", "Roofers");
    inCampaign(query, "No Campaign");
    expect(query.or.mock.calls[0][0]).toContain("campaign_name.is.null,campaign_name.eq.,");
  });
});

describe("the dashboard's weeks", () => {
  const now = new Date("2026-03-11T10:00:00-03:00");

  it("ends today and puts each email in the week it was sent", () => {
    const stats = computeOutreachStats(
      [
        lead({ status: "sent", date_sent: "2026-03-11T09:00:00-03:00" }),
        lead({ status: "sent", date_sent: "2026-03-05T00:10:00-03:00" }),
        lead({ status: "bounced", date_sent: "2026-03-04T23:50:00-03:00" }),
        lead({ status: "sent", date_sent: "2025-01-01T12:00:00-03:00" }),
      ],
      now,
    );
    expect(stats.weeks).toHaveLength(8);
    expect(stats.weeks[7]).toMatchObject({ label: "Mar 5 to 11", sent: 2, bounced: 0 });
    expect(stats.weeks[6]).toMatchObject({ label: "Feb 26 to Mar 4", sent: 1, bounced: 1 });
    expect(stats.sent).toBe(4);
  });

  it("puts a reply in the week it arrived", () => {
    const { weeks } = computeOutreachStats(
      [
        lead({
          status: "replied",
          date_sent: "2026-02-20T09:00:00-03:00",
          time_we_got_reply: "2026-03-10T09:00:00-03:00",
        }),
      ],
      now,
    );
    expect(weeks[5]).toMatchObject({ sent: 1, replied: 0 });
    expect(weeks[7]).toMatchObject({ sent: 0, replied: 1 });
  });

  it("calls a company hot because of one lead, and warm because of a reply", () => {
    const { companies } = computeOutreachStats(
      [
        lead({ company: "Hot", lead_classification: "hot" }),
        lead({ company: "Hot" }),
        lead({ company: "Warm", status: "replied" }),
        lead({ company: "" }),
      ],
      now,
    );
    expect(companies.map(({ name, temperature }) => [name, temperature])).toEqual([
      ["Warm", "warm"],
      ["Hot", "hot"],
      ["Unknown", "cold"],
    ]);
  });
});

describe("filtering leads", () => {
  const leads = [
    lead({ id: "a", lead_name: "Ana Lima", status: "sent", lead_classification: "hot" }),
    lead({ id: "b", company: "Lima Dental", status: "replied", campaign_name: "Dentists" }),
    lead({ id: "c", status: "sent", created_at: "2026-01-01T12:00:00Z" }),
  ];
  const filter = (filters: object) => filterLeads(leads, { ...NO_LEAD_FILTERS, ...filters });
  const ids = (filters: object) => filter(filters).leads.map(({ id }) => id);

  it("searches names and companies, whatever the case", () => {
    expect(ids({ search: "  LIMA " })).toEqual(["a", "b"]);
    expect(ids({ search: "nobody" })).toEqual([]);
  });

  it("combines the filters", () => {
    expect(ids({ status: "sent", classification: "hot" })).toEqual(["a"]);
    expect(ids({ campaign: "Dentists" })).toEqual(["b"]);
    expect(ids({ dateRange: { from: new Date("2026-03-01"), to: new Date("2026-03-31") } })).toEqual(["a", "b"]);
  });

  it("counts what each status would show, not only the chosen one", () => {
    expect(filter({ status: "replied" })).toMatchObject({ total: 3, statusCounts: { sent: 2, replied: 1 } });
  });
});
