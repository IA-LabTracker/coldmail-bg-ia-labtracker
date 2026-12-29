import type { Page } from "@playwright/test";
import { expect, signIn, test, USER } from "./fixtures";

const demoButton = (page: Page) => page.getByRole("button", { name: /demo data/ });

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
  await page.goto("/login?next=/import");
  await signIn(page);
  await page.locator('input[type="file"]').setInputFiles({
    name: "leads.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      [
        "company,email,region,industry,keywords,status,campaign_name,lead_name,phone,city,state",
        "Acme,ANA@acme.example,,,,,Roofers,Ana Lima,,,",
        "Beta,bia@beta.example,Texas,Roofing,roofs,sent,Roofers,Bia Reis,555,Austin,TX",
      ].join("\n"),
    ),
  });

  const next = page.getByRole("button", { name: /^(Next Step|Continue)$/ });
  const save = page.getByRole("button", { name: /^(Import 2 Leads|Save 2 leads)$/ });
  await expect(page.getByText("Ana Lima").or(next).first()).toBeVisible();
  while (!(await save.isVisible())) await next.click();
  await save.click();

  await expect(page.getByRole("button", { name: /^Import another/i })).toBeVisible();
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
  const isPhone = info.project.name === "phone";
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
  });
  const lead = (id: string, email: string) => ({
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
  });
  supabase.tables.sender_emails = [mailbox("ana", "resend"), mailbox("bia", "resend")];
  supabase.tables.emails = [
    lead("1", "one@acme.example"),
    lead("2", "two@acme.example"),
    lead("3", "three@acme.example"),
    lead("4", "ONE@acme.example"),
  ];
  const sent: { dispatches: { platform: string; sender_email: { id: string }; emails: { id: string }[] }[] }[] = [];
  await page.route("https://n8n.invalid/webhook", (route) => {
    sent.push(route.request().postDataJSON());
    return route.fulfill({ json: {}, headers: { "access-control-allow-origin": "*" } });
  });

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
