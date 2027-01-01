import type { Page } from "@playwright/test";
import { answerAsSupabase, expect, signIn, test, USER } from "./fixtures";

const demoButton = (page: Page) => page.getByRole("button", { name: /demo data/ });

const mailbox = (id: string, platform: string) => ({
  id,
  user_id: USER.id,
  email_address: `${id}@my-company.example`,
  display_name: id,
  domain: "my-company.example",
  provider: "manual",
  provider_id: null,
  platform,
  status: "active",
  daily_limit: 15,
  created_at: "2026-01-01T00:00:00Z",
});

const lead = (id: string, email: string, fields = {}) => ({
  id,
  user_id: USER.id,
  lead_name: `Lead ${id}`,
  company: `Company ${id}`,
  email,
  campaign_name: "Roofers",
  status: "researched",
  lead_classification: "cold",
  keywords: [],
  created_at: "2026-03-10T12:00:00Z",
  ...fields,
});

/** Two who can get an email and three who can't. */
const mixedLeads = () => [
  lead("1", "one@acme.example"),
  lead("2", "two@acme.example", { reply_we_got: "Please remove me from your list" }),
  lead("3", "three@acme.example", { status: "bounced" }),
  lead("4", "four@acme.example", { status: "replied", reply_we_got: "Sounds great" }),
  lead("5", "five@acme.example", { status: "opened" }),
];

const LEFT_OUT = "3 left out: 1 said no or opted out, 1 bounced, 1 already replied";

interface Sent {
  total_leads: number;
  dispatches: { platform: string; sender_email: { id: string }; emails: { id: string }[] }[];
}

/** Answers in the place of N8N and keeps what it got. */
async function catchSent(page: Page): Promise<Sent[]> {
  const sent: Sent[] = [];
  await page.route("https://n8n.invalid/webhook", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({ json: {}, headers: { "access-control-allow-origin": "*" } });
  });
  return sent;
}

async function openSendDialogWithEveryLead(page: Page, isPhone: boolean) {
  await page.goto(isPhone ? "/login?next=/leads" : "/login?next=/dashboard");
  await signIn(page);
  if (isPhone) {
    await page.getByRole("button", { name: "Select", exact: true }).click();
    await page.getByRole("checkbox", { name: "Select every lead in this list" }).click();
  } else {
    await page.getByRole("tab", { name: "Email Manager" }).click();
    await page.getByRole("table").getByRole("checkbox").first().click();
  }
  await page.getByRole("button", { name: /^Send( email)?$/ }).click();
}

async function importFile(page: Page, lines: string[]) {
  await page.goto("/login?next=/import");
  await signIn(page);
  await page.locator('input[type="file"]').setInputFiles({
    name: "leads.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(lines.join("\n")),
  });
  const next = page.getByRole("button", { name: /^(Next Step|Continue)$/ });
  const save = page.getByRole("button", { name: /^(Import|Save) \d+ leads?$/i });
  await expect(next.first()).toBeVisible();
  while (!(await save.isVisible())) await next.click();
  await save.click();
  await expect(page.getByRole("button", { name: /^Import another/i })).toBeVisible();
}

test("signing in goes back to the screen, with real data and nothing for guests", async ({ page, supabase }) => {
  supabase.tables.sender_emails = [
    {
      id: "m1",
      user_id: USER.id,
      email_address: "sales@my-company.example",
      display_name: "Sales",
      domain: "my-company.example",
      provider: "manual",
      platform: "resend",
      status: "active",
      daily_limit: 15,
      created_at: "2026-01-01T00:00:00Z",
    },
  ];
  await page.goto("/login?next=/sender-emails");
  await signIn(page);

  await expect(page).toHaveURL("/sender-emails");
  await expect(page.getByText("sales@my-company.example").first()).toBeVisible();
  await expect(demoButton(page)).toBeHidden();
  expect(supabase.writes).toEqual([]);
});

test.describe(() => {
  test.use({ expectedFailures: ["/auth/v1/token"] });

  test("a wrong password says so and stays on the page", async ({ page, supabase: _ }) => {
    await page.goto("/login");
    await signIn(page, "wrong");
    await expect(page.getByText("Invalid login credentials")).toBeVisible();
    await expect(page).toHaveURL("/login");
  });
});

test("signing in on another tab clears the made-up data from this one", async ({ page, context, supabase }) => {
  await page.goto("/search");
  const campaign = page.locator('[name="campaignName"]');
  await expect(campaign).toHaveValue("Dental Clinics");

  const otherTab = await context.newPage();
  await answerAsSupabase(otherTab, supabase);
  await otherTab.goto("/login");
  await signIn(otherTab);
  await expect(otherTab).toHaveURL("/dashboard");

  await expect(demoButton(page)).toBeHidden();
  await expect(campaign).toHaveValue("");
  expect(supabase.writes).toEqual([]);
});

test("the login never sends someone to another site", async ({ page, supabase: _ }) => {
  await page.goto("/login?next=//evil.example");
  await signIn(page);
  await expect(page).toHaveURL("/dashboard");
});

test.describe(() => {
  // The app's server can't check a made-up session, so it answers 401.
  test.use({ expectedFailures: ["/api/linkedin-accounts"] });

  test("settings only save an address outside the server's network", async ({ page, supabase }) => {
    await page.goto("/login?next=/settings");
    await signIn(page);
    const webhook = page.getByPlaceholder(/n8n\.example\.com/).first();
    const save = page.getByRole("button", { name: "Save", exact: true });

    await webhook.fill("http://[::1]/hook");
    await save.click();
    await expect(page.getByText(/private hosts are not allowed/)).toBeVisible();
    expect(supabase.writes).toEqual([]);

    await webhook.fill("https://n8n.example.com/webhook/mine");
    await save.click();
    await expect
      .poll(() => supabase.writes)
      .toEqual([
        {
          method: "PATCH",
          table: "settings",
          body: { webhook_url: "https://n8n.example.com/webhook/mine", linkedin_webhook_url: "" },
        },
      ]);
  });
});

test("a spreadsheet becomes leads of that person", async ({ page, supabase }) => {
  await importFile(page, [
    "company,email,region,industry,keywords,status,campaign_name,lead_name,phone,city,state",
    "Acme,ANA@acme.example,,,,,Roofers,Ana Lima,,,",
    "Beta,bia@beta.example,Texas,Roofing,roofs,sent,Roofers,Bia Reis,555,Austin,TX",
  ]);
  expect(supabase.writes).toMatchObject([
    {
      method: "POST",
      table: "emails",
      body: [
        { user_id: USER.id, company: "Acme", email: "ana@acme.example", status: "researched", campaign_name: "Roofers" },
        { user_id: USER.id, company: "Beta", email: "bia@beta.example", status: "sent", city: "Austin" },
      ],
    },
  ]);
});

test("importing a lead again keeps its history", async ({ page, supabase }) => {
  supabase.tables.emails = [
    lead("1", "ana@acme.example", { status: "replied", phone: "555", region: "Texas", notes: "Call in May" }),
  ];
  await importFile(page, [
    "company,email,region,industry,keywords,status,campaign_name,lead_name,phone,city,state",
    "Acme,ana@acme.example,,Solar,,,Spring,,,,",
  ]);

  expect(supabase.writes).toHaveLength(1);
  const [saved] = supabase.writes[0].body as Record<string, unknown>[];
  expect(saved).toMatchObject({
    company: "Acme",
    campaign_name: "Spring",
    industry: "Solar",
    status: "replied",
    phone: "555",
    region: "Texas",
    lead_name: "Lead 1",
  });
  for (const kept of ["notes", "lead_classification", "response_content", "reply_we_got"]) {
    expect(saved).not.toHaveProperty(kept);
  }
});

test("a session that ended asks to sign in again, instead of showing an empty account", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("coldmail:signed-in", "true"));
  await page.goto("/campaigns");
  await expect(page).toHaveURL(/\/login\?message=/);
  await expect(page.getByText("We couldn't restore your session.")).toBeVisible();
});

test("signing out closes the account, and the next visit is a guest's", async ({ page, supabase: _ }, info) => {
  await page.goto("/login");
  await signIn(page);
  await expect(page).toHaveURL("/dashboard");

  if (info.project.name === "phone") await page.goto("/more");
  await page.getByRole("button", { name: /^sign out$/i }).click();
  await page.getByRole("alertdialog").or(page.getByRole("dialog")).getByRole("button", { name: /^sign out$/i }).click();
  await expect(page).toHaveURL("/login");

  await page.goto("/campaigns");
  await expect(demoButton(page)).toBeVisible();
});

test("sending splits the leads between the mailboxes, and emails nobody twice", async ({
  page,
  supabase,
}, info) => {
  supabase.tables.sender_emails = [mailbox("ana", "resend"), mailbox("bia", "resend")];
  supabase.tables.emails = [
    lead("1", "one@acme.example"),
    lead("2", "two@acme.example"),
    lead("3", "three@acme.example"),
    lead("4", "ONE@acme.example"),
  ];
  const sent = await catchSent(page);

  await openSendDialogWithEveryLead(page, info.project.name === "phone");
  await page.getByRole("dialog").getByRole("button", { name: /^Send (now|3 leads)$/ }).click();

  await expect(page.getByText(/^3 leads /)).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ total_leads: 3, schedule: false, date: null, platform: "resend" });
  const ids = sent[0].dispatches.map(({ sender_email, emails }) => [sender_email.id, emails.map(({ id }) => id)]);
  expect(ids).toEqual([
    ["ana", ["1", "3"]],
    ["bia", ["2"]],
  ]);
  expect(supabase.writes).toMatchObject([
    { method: "PATCH", table: "emails", body: { sender_email_id: "ana", dispatch_platform: "resend" } },
    { method: "PATCH", table: "emails", body: { sender_email_id: "bia", dispatch_platform: "resend" } },
  ]);
});

test("sending leaves out who opted out, bounced or already replied, and says so", async ({
  page,
  supabase,
}, info) => {
  supabase.tables.sender_emails = [mailbox("ana", "resend")];
  supabase.tables.emails = mixedLeads();
  const sent = await catchSent(page);

  await openSendDialogWithEveryLead(page, info.project.name === "phone");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText(/^3 (left out|de fora): /)).toBeVisible();
  await dialog.getByRole("button", { name: /^Send (now|2 leads)$/ }).click();

  await expect(page.getByText(/^2 leads /)).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0].total_leads).toBe(2);
  expect(sent[0].dispatches.flatMap(({ emails }) => emails.map(({ id }) => id))).toEqual(["1", "5"]);
});

test.describe(() => {
  test.use({ expectedFailures: ["/rest/v1/reply_actions"] });

  test("nothing can be sent while the app can't tell who opted out", async ({ page, supabase }, info) => {
    supabase.tables.sender_emails = [mailbox("ana", "resend")];
    supabase.tables.emails = mixedLeads();
    const sent = await catchSent(page);
    await page.route("**/rest/v1/reply_actions*", (route) =>
      route.fulfill({ status: 400, json: { message: "down" }, headers: { "access-control-allow-origin": "*" } }),
    );

    await openSendDialogWithEveryLead(page, info.project.name === "phone");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText(/couldn't check who opted out|conferir quem pediu para sair/)).toBeVisible();
    await expect(dialog.getByRole("button", { name: /^Send (now|\d+ leads)$/ })).toBeDisabled();
    expect(sent).toEqual([]);
  });
});

test("sending from the page of a mailbox leaves out the same people", async ({
  page,
  supabase,
}, info) => {
  supabase.tables.sender_emails = [mailbox("ana", "resend")];
  supabase.tables.emails = mixedLeads();
  const sent = await catchSent(page);

  await page.goto("/login?next=/sender-emails");
  await signIn(page);
  await expect(page.getByText("ana@my-company.example").first()).toBeVisible();
  await page.goto("/sender-emails/ana");
  if (info.project.name === "phone") {
    await page.getByRole("button", { name: "Select", exact: true }).click();
    await page.getByRole("checkbox", { name: "Select every lead in this list" }).click();
  } else {
    await page.getByRole("table").getByRole("checkbox").first().click();
  }
  await page.getByRole("button", { name: /^(Send|Dispatch)/ }).click();

  await expect(page.getByText(LEFT_OUT)).toBeVisible();
  expect(sent.map(({ dispatches }) => dispatches[0].emails.map(({ id }) => id))).toEqual([["1", "5"]]);
});

test("a schedule leaves out the same people", async ({ page, supabase }) => {
  supabase.tables.sender_emails = [mailbox("ana", "resend")];
  supabase.tables.emails = mixedLeads();
  supabase.tables.schedules = [
    {
      id: "s1",
      user_id: USER.id,
      name: "Weekly push",
      type: "recurring",
      status: "paused",
      scheduled_date: null,
      scheduled_time: "09:00",
      recurring_days: ["mon", "wed", "fri"],
      lead_selections: [{ campaignName: "Roofers", allLeads: true, leadIds: [] }],
      sender_email_id: "ana",
      total_leads: 5,
      leads_sent: 0,
      created_at: "2026-03-10T12:00:00Z",
      updated_at: "2026-03-10T12:00:00Z",
    },
  ];
  const sent = await catchSent(page);

  await page.goto("/login?next=/schedules");
  await signIn(page);
  await page.getByText("Weekly push").first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Activate" }).click();
  await expect(page.getByText(LEFT_OUT)).toBeVisible();
  expect(sent.map(({ dispatches }) => dispatches[0].emails.map(({ id }) => id))).toEqual([["1", "5"]]);
});
