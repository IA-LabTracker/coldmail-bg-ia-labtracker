const ALLOWED_LANDING_PATHS = [
  "/dashboard",
  "/inbox",
  "/leads",
  "/campaigns",
  "/import",
  "/schedules",
  "/sender-emails",
  "/templates",
  "/linkedin-table",
  "/search",
  "/settings",
  "/profile",
  "/pricing",
  "/more",
];

/**
 * Returns `path` when it is a known internal screen, otherwise "/dashboard".
 * Rejects anything that could leave the app: `//host`, absolute URLs, unknown paths.
 */
export function safeLandingPath(path: string | null): string {
  if (!path?.startsWith("/")) return "/dashboard";

  // Parse first: the browser resolves "..", backslashes and "//" the same way.
  const base = "http://internal.invalid";
  let url: URL;
  try {
    url = new URL(path, base);
  } catch {
    return "/dashboard";
  }
  const { origin, pathname, search } = url;
  const isAllowed =
    origin === base &&
    ALLOWED_LANDING_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  return isAllowed ? pathname + search : "/dashboard";
}
