import { beforeEach, describe, expect, it, vi } from "vitest";
import { setGuest } from "@/lib/guest/store";
import {
  describeLeftOut,
  leftOutReason,
  loadLeftOut,
  splitRecipients,
  type LeftOut,
} from "@/lib/recipients";
import { lead } from "./builders";

describe("who can't get another email", () => {
  it.each([
    ["Please remove me from this list.", "optedOut"],
    ["Não me envie mais, por favor", "optedOut"],
    ["Stop emailing me", "optedOut"],
    ["No thanks, we already work with an agency.", "optedOut"],
    ["Sounds great, tell me more", "replied"],
    ["We have no budget for this quarter", "replied"],
    ["I'm out of the office until Monday", null],
  ])("a reply that says %j: %s", (reply_we_got, reason) => {
    expect(leftOutReason(lead({ status: "replied", reply_we_got }))).toBe(reason);
  });

  it("someone who opted out stays out, whatever the status says now", () => {
    expect(leftOutReason(lead({ status: "researched", reply_we_got: "unsubscribe" }))).toBe("optedOut");
  });

  it("an address that bounced stays out, and one that only opened the email doesn't", () => {
    expect(leftOutReason(lead({ status: "bounced" }))).toBe("bounced");
    expect(leftOutReason(lead({ status: "replied" }))).toBe("replied");
    for (const status of ["researched", "scheduled", "sent", "opened"] as const) {
      expect(leftOutReason(lead({ status }))).toBeNull();
    }
  });

  it("the intent chosen in the Inbox wins over the text", () => {
    const reply = { status: "replied" as const, reply_we_got: "No me escriban" };
    expect(leftOutReason(lead(reply), "unsubscribe")).toBe("optedOut");
    expect(leftOutReason(lead({ ...reply, reply_we_got: "opt out" }), "positive")).toBe("replied");
  });
});

describe("asking the database", () => {
  let tables: Record<string, (url: URL) => object[]>;

  beforeEach(() => {
    setGuest(false);
    tables = { emails: () => [], reply_actions: () => [] };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => {
        const url = new URL(input);
        const rows = tables[url.pathname.split("/").pop()!](url);
        return new Response(JSON.stringify(rows), { headers: { "content-type": "application/json" } });
      }),
    );
  });

  it("goes by address, with the strongest reason, and uses the Inbox choices", async () => {
    tables.emails = (url) =>
      url.searchParams.has("status")
        ? [
            { id: "1", email: "Ana@acme.example", status: "replied", reply_we_got: "Sure" },
            { id: "2", email: "bia@beta.example", status: "replied", reply_we_got: "Basta" },
          ]
        : [{ id: "3", email: "ana@acme.example", status: "sent", reply_we_got: "unsubscribe" }];
    tables.reply_actions = () => [{ email_id: "2", intent_override: "unsubscribe" }];

    expect(Object.fromEntries(await loadLeftOut("user-1"))).toEqual({
      "ana@acme.example": "optedOut",
      "bia@beta.example": "optedOut",
    });
  });

  it("reads past the first 1,000", async () => {
    tables.emails = (url) => {
      if (!url.searchParams.has("status")) return [];
      const offset = Number(url.searchParams.get("offset"));
      return Array.from({ length: offset === 0 ? 1000 : 5 }, (_, i) => {
        const id = String(offset + i);
        return { id, email: `${id}@acme.example`, status: "bounced", reply_we_got: "" };
      });
    };
    expect((await loadLeftOut("user-1")).size).toBe(1005);
  });

  it("fails instead of saying that everyone can get it", async () => {
    vi.mocked(fetch).mockImplementation(async () => new Response('{"message":"down"}', { status: 400 }));
    await expect(loadLeftOut("user-1")).rejects.toMatchObject({ message: "down" });
  });
});

describe("splitting the selection", () => {
  const leftOut: LeftOut = new Map([
    ["bia@beta.example", "bounced"],
    ["caio@beta.example", "replied"],
    ["davi@beta.example", "replied"],
  ]);

  it("keeps the others in order and says why each one is out", () => {
    const selected = ["ana@acme.example", "BIA@beta.example", "caio@beta.example", "eva@acme.example"];
    const { leads, reasons } = splitRecipients(selected.map((email) => lead({ email })), leftOut);
    expect(leads.map(({ email }) => email)).toEqual(["ana@acme.example", "eva@acme.example"]);
    expect(reasons).toEqual(["bounced", "replied"]);
  });

  it("is told in the language of the screen, and not at all when nobody is out", () => {
    expect(describeLeftOut(["replied", "optedOut", "replied"])).toBe(
      "3 left out: 1 said no or opted out, 2 already replied",
    );
    expect(describeLeftOut(["bounced"], "pt")).toBe("1 de fora: 1 com e-mail devolvido");
    expect(describeLeftOut([])).toBeUndefined();
  });
});
