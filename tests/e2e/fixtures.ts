import { expect, Page, test as base } from "@playwright/test";
import { APP_URL, SUPABASE_URL } from "./env";

type Row = Record<string, unknown>;

interface FakeSupabase {
  /** What each table returns. One that isn't here is empty. */
  tables: Record<string, Row[]>;
  /** Everything the app tried to save. */
  writes: { method: string; table: string; body: unknown }[];
}

export const USER = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "tester@example.com",
  password: "a-test-password",
};

function newSession() {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const expires_at = Math.floor(Date.now() / 1000) + 3600;
  const user = {
    id: USER.id,
    email: USER.email,
    aud: "authenticated",
    role: "authenticated",
    app_metadata: {},
    user_metadata: {},
    created_at: "2026-01-01T00:00:00Z",
  };
  const claims = { sub: USER.id, exp: expires_at, role: user.role, aud: user.aud };
  return {
    access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}.c2lnbmF0dXJl`,
    token_type: "bearer",
    expires_in: 3600,
    expires_at,
    refresh_token: "a-refresh-token",
    user,
  };
}

export async function answerAsSupabase(page: Page, fake: FakeSupabase) {
  await page.route(`${SUPABASE_URL}/**`, async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const reply = (status: number, body: unknown = null) =>
      route.fulfill({ status, json: body, headers: { "access-control-allow-origin": "*" } });

    if (pathname === "/auth/v1/token") {
      return request.postDataJSON().password === USER.password
        ? reply(200, newSession())
        : reply(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
    }
    if (pathname === "/auth/v1/user") return reply(200, newSession().user);
    if (pathname.startsWith("/auth/")) return reply(200, {});
    if (pathname.startsWith("/rest/v1/rpc/")) return reply(200, []);

    const table = pathname.replace("/rest/v1/", "");
    if (request.method() !== "GET" && request.method() !== "HEAD") {
      fake.writes.push({ method: request.method(), table, body: request.postDataJSON() });
      return reply(201, []);
    }
    const rows = fake.tables[table] ?? [];
    const wantsOne = request.headers().accept?.includes("vnd.pgrst.object");
    return reply(200, wantsOne ? rows[0] : rows);
  });
}

interface Fixtures {
  /** Parts of the addresses that should answer with an error in this test. */
  expectedFailures: string[];
  watch: void;
  supabase: FakeSupabase;
}

/**
 * Every test fails if the page has an error or sends a request out of the app. The only place
 * it may reach is Supabase, and only in tests that ask for the fake one.
 */
export const test = base.extend<Fixtures>({
  expectedFailures: [[], { option: true }],
  watch: [
    async ({ page, expectedFailures }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() !== "error") return;
        // The browser's own message about a failed request has no address. See below.
        if (message.text().startsWith("Failed to load")) return;
        // Playwright's own scripts, stopped by the sandbox of the template preview.
        if (message.text().startsWith("Blocked script execution in 'about:srcdoc'")) return;
        problems.push(message.text());
      });
      page.on("response", (response) => {
        if (response.ok() || response.status() < 400) return;
        if (expectedFailures.some((part) => response.url().includes(part))) return;
        problems.push(`${response.status()} from ${response.url()}`);
      });
      await page.route(
        (url) => url.protocol.startsWith("http") && url.origin !== APP_URL,
        (route) => {
          problems.push(`Request to ${route.request().url()}`);
          return route.abort();
        },
      );
      // The tour has its own test.
      await page.addInitScript(() => {
        if (window === window.top) localStorage.setItem("coldmail:tour-seen", "true");
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
  // Depends on `watch` because the last route added is the first one asked.
  supabase: async ({ page, watch: _ }, use) => {
    const fake: FakeSupabase = {
      tables: { settings: [{ id: "s1", user_id: USER.id, webhook_url: "", linkedin_webhook_url: "" }] },
      writes: [],
    };
    await answerAsSupabase(page, fake);
    await use(fake);
  },
});

export async function signIn(page: Page, password = USER.password) {
  const form = page.locator("form");
  await form.locator('[name="email"]').fill(USER.email);
  await form.locator('[name="password"]').fill(password);
  await form.locator('[type="submit"]').click();
}

export { expect };
