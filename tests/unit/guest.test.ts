import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDemoTables } from "@/lib/guest/demoData";
import {
  carryDemoTo,
  getGuestState,
  isDemoOn,
  requireAccount,
  setGuest,
  setSignInPromptOpen,
  signInHref,
  toggleDemo,
} from "@/lib/guest/store";
import { supabase } from "@/lib/supabase";

const goTo = (pathname: string) => window.history.pushState({}, "", pathname);

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("A guest reached the network"))),
  );
  sessionStorage.clear();
  setGuest(false);
  setGuest(true);
  goTo("/dashboard");
});

describe("a guest", () => {
  it("is asked to sign in before anything is saved", () => {
    expect(requireAccount()).toBe(false);
    expect(getGuestState().signInPromptOpen).toBe(true);
  });

  it("can't write, even if a screen forgets to ask", async () => {
    for (const write of [
      supabase.from("emails").insert({ company: "Acme" }),
      supabase.from("emails").update({ company: "Acme" }).eq("id", "1"),
      supabase.from("emails").upsert({ company: "Acme" }),
      supabase.from("emails").delete().eq("id", "1"),
    ]) {
      expect((await write).error?.code).toBe("GUEST_READ_ONLY");
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sees the demo data from the start, and an empty account after hiding it", async () => {
    expect((await supabase.from("emails").select("*")).data?.length).toBeGreaterThan(50);
    toggleDemo("dashboard");
    expect((await supabase.from("emails").select("*")).data).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("hides the demo data one screen at a time, and takes it along a link", () => {
    toggleDemo("campaigns");
    expect(isDemoOn("campaigns")).toBe(false);
    expect(isDemoOn("dashboard")).toBe(true);
    carryDemoTo("campaigns");
    expect(isDemoOn("campaigns")).toBe(true);
  });

  it("still has the demo data hidden after a reload", () => {
    toggleDemo("dashboard");
    setGuest(false);
    setGuest(true);
    expect(isDemoOn("dashboard")).toBe(false);
  });

  it("gets no demo data where there is nothing to fill in", () => {
    for (const screen of ["", "login", "signup", "terms", "pricing", "more"]) {
      expect(isDemoOn(screen)).toBe(false);
    }
  });

  it("goes back to the same tab after signing in, but not to a made-up record", () => {
    expect(signInHref("/campaigns/Made%20up")).toBe("/login?next=/campaigns");
  });
});

describe("someone signed in", () => {
  beforeEach(() => {
    setSignInPromptOpen(false);
    setGuest(false);
  });

  it("is never asked to sign in and never sees made-up data", () => {
    expect(requireAccount()).toBe(true);
    expect(getGuestState()).toMatchObject({ signInPromptOpen: false, hiddenDemos: [] });
    for (const screen of ["dashboard", "campaigns", "inbox", "search", "import"]) {
      expect(isDemoOn(screen)).toBe(false);
    }
  });

  it("reads from the real database", async () => {
    await supabase.from("emails").select("*");
    expect(vi.mocked(fetch).mock.calls[0][0]).toContain("https://example.supabase.co/rest/v1/emails");
  });
});

describe("queries on the demo data", () => {
  it("filters, sorts and counts like the database", async () => {
    const { data, count } = await supabase
      .from("emails")
      .select("*", { count: "exact" })
      .eq("status", "replied")
      .order("created_at", { ascending: false })
      .range(0, 4);

    const dates = data!.map((row) => row.created_at);
    expect(data).toHaveLength(5);
    expect(data!.every((row) => row.status === "replied")).toBe(true);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(count).toBe(getDemoTables().emails.filter((row) => row.status === "replied").length);
  });

  it("reports a single record that doesn't exist the same way", async () => {
    const missing = () => supabase.from("emails").select("*").eq("id", "missing");
    expect((await missing().single()).error?.code).toBe("PGRST116");
    expect(await missing().maybeSingle()).toMatchObject({ data: null, error: null });
  });
});

describe("the demo data", () => {
  const tables = getDemoTables();

  it("only has addresses that can't receive email", () => {
    const addresses = JSON.stringify(tables).match(/[\w.+-]+@[\w.-]+/g) ?? [];
    expect(addresses.length).toBeGreaterThan(50);
    expect(addresses.filter((address) => !/(\.example|@example\.com)$/.test(address))).toEqual([]);
  });

  it("only points at records that exist", () => {
    const senders = new Set(tables.sender_emails.map(({ id }) => id));
    for (const table of ["emails", "sender_warmups", "schedules"]) {
      for (const { sender_email_id } of tables[table]) {
        if (sender_email_id) expect(senders).toContain(sender_email_id);
      }
    }
  });
});

describe("the code that writes", () => {
  const root = path.resolve(__dirname, "../..");
  const files = ["components", "hooks"].flatMap((folder) =>
    readdirSync(path.join(root, folder), { recursive: true, encoding: "utf8" })
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => path.join(folder, name)),
  );
  const WRITES =
    /\.from\([^)]*\)\s*\.(insert|update|upsert|delete)\(|saveImportedLeads\(|method:\s*["'](POST|PUT|PATCH|DELETE)["']/;

  it("always asks guests to sign in", () => {
    const writers = files
      .map((name) => ({ name, code: readFileSync(path.join(root, name), "utf8") }))
      .filter(({ code }) => WRITES.test(code));

    expect(writers.length).toBeGreaterThan(20);
    expect(writers.filter(({ code }) => !code.includes("requireAccount()")).map(({ name }) => name)).toEqual([]);
  });
});
