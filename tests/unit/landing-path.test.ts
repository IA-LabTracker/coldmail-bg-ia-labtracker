import { describe, expect, it } from "vitest";
import { NAV_ITEMS } from "@/lib/navigation";
import { safeLandingPath } from "@/lib/landingPath";
import { PHONE_SCREENS } from "@/lib/phoneNavigation";

describe("where the login goes next", () => {
  it("goes back to any screen in the menus", () => {
    for (const { href } of [...NAV_ITEMS, ...PHONE_SCREENS]) expect(safeLandingPath(href)).toBe(href);
  });

  it("keeps the rest of an internal address", () => {
    expect(safeLandingPath("/campaigns/Roofers%20TX?tab=leads")).toBe("/campaigns/Roofers%20TX?tab=leads");
  });

  it.each([
    null,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/%5C%5Cevil.example",
    "javascript:alert(1)",
    "/login",
    "/dashboard-evil",
    "/dashboard/../login",
    "/dashboard/..//evil.example",
  ])("never leaves the app: %s", (path) => {
    expect(safeLandingPath(path)).toBe("/dashboard");
  });
});
