import type { Page } from "@playwright/test";
import { PHONE_SCREENS } from "@/lib/phoneNavigation";
import { expect, test } from "./fixtures";

const demoButton = (page: Page, action: "Show" | "Hide") =>
  page.getByRole("button", { name: `${action} demo data` });

test("a first visit opens the tour over a screen that is already filled in", async ({ page }) => {
  // Runs after the one that skips the tour. Only once, so the reload below is a second visit.
  await page.addInitScript(() => {
    if (sessionStorage.getItem("visited")) return;
    sessionStorage.setItem("visited", "true");
    localStorage.removeItem("coldmail:tour-seen");
  });
  await page.goto("/");
  await expect(page).toHaveURL("/dashboard");

  const tour = page.getByRole("dialog");
  await expect(tour).toContainText("Welcome to Cold Email Pro");
  await expect(tour).toContainText("1 of 3");
  await tour.getByRole("button", { name: "Start" }).click();
  await expect(tour).toContainText("Everything is in this menu");
  await tour.getByRole("button", { name: "Next" }).click();
  await expect(tour).toContainText("Everything here is made up");
  await tour.getByRole("button", { name: "Done" }).click();
  await expect(demoButton(page, "Hide")).toBeVisible();

  await page.reload();
  await expect(demoButton(page, "Hide")).toBeVisible();
  await expect(tour).toBeHidden();
});

test("hiding the demo data lasts after a reload", async ({ page }) => {
  await page.goto("/campaigns");
  await demoButton(page, "Hide").click();
  await expect(demoButton(page, "Show")).toBeVisible();
  await page.reload();
  await expect(demoButton(page, "Show")).toBeVisible();
});

/** What the screen shows, with what is typed in its fields. */
async function content(page: Page) {
  await page.waitForLoadState("networkidle");
  return page.getByRole("main").evaluate((main) => {
    const fields = Array.from(main.querySelectorAll<HTMLInputElement>("input, textarea"));
    return [(main as HTMLElement).innerText, ...fields.map(({ value }) => value)].join("\n");
  });
}

// Bigger screens have no Leads tab. They go to the dashboard, which has the same list.
for (const { href } of PHONE_SCREENS) {
  test(`${href} opens without an account, with demo data and empty`, async ({ page }) => {
    await page.goto(href);

    await expect(demoButton(page, "Hide")).toBeVisible();
    const filled = await content(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    await demoButton(page, "Hide").click();
    await expect(demoButton(page, "Show")).toBeVisible();
    expect(await content(page)).not.toBe(filled);
  });
}

test("saving asks for an account, and keeps what was typed", async ({ page }) => {
  await page.goto("/settings");
  const webhook = page.getByPlaceholder(/n8n\.example\.com/).first();
  await webhook.fill("https://n8n.example.com/webhook/mine");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  const prompt = page.getByRole("dialog", { name: "Sign in to do this" });
  await expect(prompt.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login?next=/settings");
  await prompt.getByRole("button", { name: "Keep exploring" }).click();
  await expect(prompt).toBeHidden();
  await expect(webhook).toHaveValue("https://n8n.example.com/webhook/mine");
});

test("the server doesn't answer without an account", async ({ request }) => {
  expect((await request.get("/api/linkedin-accounts")).status()).toBe(401);
  expect((await request.post("/api/schedules/trigger", { data: {} })).status()).toBe(401);
  expect((await request.post("/api/unipile-auth", { data: {} })).status()).toBe(401);
  expect((await request.post("/api/zapmail/sync", { data: {} })).status()).toBe(401);
});
