import { beforeEach, describe, expect, it, vi } from "vitest";
import { type SavedLead, saveImportedLeads, updatedLead } from "@/lib/importLeads";
import { setGuest } from "@/lib/guest/store";
import type { ImportRow } from "@/types";

/** A row of a spreadsheet that only has the company and the address. */
const row = (fields: Partial<ImportRow> = {}): ImportRow => ({
  company: "Acme",
  email: "ana@acme.example",
  region: "Utah",
  industry: "",
  keywords: [],
  status: "researched",
  campaign_name: "",
  lead_name: "",
  phone: "",
  city: "",
  state: "",
  address: "",
  google_maps_url: "",
  lead_category: "",
  ...fields,
});

const saved = (fields: Partial<SavedLead> = {}): SavedLead => ({
  company: "Acme",
  email: "ana@acme.example",
  region: "Texas",
  industry: "Roofing",
  keywords: ["roofs"],
  status: "replied",
  lead_name: "Ana Lima",
  phone: "555",
  city: "Austin",
  state: "TX",
  address: "1 Main St",
  google_maps_url: "https://maps.example/1",
  lead_category: "Roofer",
  ...fields,
});

describe("a lead that is already saved", () => {
  it("doesn't lose what the spreadsheet doesn't have", () => {
    expect(updatedLead(row(), saved())).toEqual(saved());
  });

  it("gets what the spreadsheet has", () => {
    const news = { region: "Nevada", industry: "Solar", keywords: ["panels"], phone: "777", city: "Reno" };
    expect(updatedLead(row(news), saved())).toEqual(saved(news));
  });

  it.each([
    ["researched", "sent", "sent"],
    ["sent", "replied", "replied"],
    ["bounced", "opened", "bounced"],
    ["replied", "sent", "replied"],
    ["researched", "researched", "researched"],
  ] as const)("moves forward, never back: %s saved, %s in the spreadsheet", (before, inFile, after) => {
    expect(updatedLead(row({ status: inFile }), saved({ status: before })).status).toBe(after);
  });
});

describe("saving the spreadsheet", () => {
  const requests: { method: string; url: URL; body: Record<string, unknown>[] }[] = [];
  let database: SavedLead[] = [];

  beforeEach(() => {
    requests.length = 0;
    database = [];
    setGuest(false);
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string, init: RequestInit) => {
        const method = init.method ?? "GET";
        requests.push({ method, url: new URL(input), body: init.body ? JSON.parse(String(init.body)) : [] });
        return new Response(JSON.stringify(method === "GET" ? database : []), {
          headers: { "content-type": "application/json" },
        });
      }),
    );
  });

  const importRows = (rows: ImportRow[], onProgress = vi.fn()) =>
    saveImportedLeads({ userId: "user-1", rows, defaultCampaign: " Roofers ", onProgress });
  const writes = () => requests.filter(({ method }) => method === "POST");

  it("adds a new lead with everything it needs to start", async () => {
    await importRows([row()]);
    expect(writes()).toHaveLength(1);
    expect(writes()[0].body).toMatchObject([
      { user_id: "user-1", campaign_name: "Roofers", status: "researched", lead_classification: "cold", notes: "" },
    ]);
  });

  it("never mentions the notes, classification or reply of a saved lead", async () => {
    database = [saved()];
    await importRows([row({ campaign_name: "Solar" }), row({ email: "bia@beta.example" })]);

    const [added, updated] = writes();
    expect(added.body.map(({ email }) => email)).toEqual(["bia@beta.example"]);
    expect(updated.body).toEqual([{ ...saved(), user_id: "user-1", campaign_name: "Solar" }]);
    expect(updated.url.searchParams.get("columns")).not.toMatch(/notes|classification|reply|response/);
  });

  it("doesn't mix leads that have no address", async () => {
    database = [saved({ email: "" })];
    await importRows([row({ email: "", company: "Beta" })]);
    expect(requests.map(({ method }) => method)).toEqual(["POST"]);
    expect(writes()[0].body[0]).toMatchObject({ company: "Beta", phone: null });
  });

  it("goes 100 at a time and says how far it is", async () => {
    const onProgress = vi.fn();
    const rows = Array.from({ length: 150 }, (_, i) => row({ email: `lead${i}@acme.example` }));
    expect(await importRows(rows, onProgress)).toBe(150);
    expect(onProgress.mock.calls).toEqual([[100], [150]]);
    expect(writes().map(({ body }) => body.length)).toEqual([100, 50]);
  });

  it("saves nothing if it can't tell who is already there", async () => {
    vi.mocked(fetch).mockImplementation(async () => new Response('{"message":"down"}', { status: 400 }));
    await expect(importRows([row()])).rejects.toMatchObject({ message: "down" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
