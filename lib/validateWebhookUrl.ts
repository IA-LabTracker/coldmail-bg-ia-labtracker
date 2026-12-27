/**
 * SSRF guard for user-supplied webhook URLs that the server will fetch.
 *
 * Blocks: non-http(s) protocols, private/loopback/link-local IP literals,
 * and unusual ports. DNS rebinding still requires the caller to do its own
 * IP-pinned fetch; this only stops the obvious literal-IP attacks against
 * cloud metadata, internal services, and localhost.
 */

const PRIVATE_HOSTNAMES = new Set([
  "localhost",
  "0",
  "0.0.0.0",
  "ip6-localhost",
  "ip6-loopback",
]);

const PRIVATE_IP_PATTERNS: RegExp[] = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./, // CGNAT 100.64/10
  /^0\./,
  /^::/, // this machine, and IPv4 written inside IPv6
  /^64:ff9b:/, // IPv4 behind a NAT64 gateway
  /^f[cd][0-9a-f]{2}:/, // private networks
  /^fe[89ab][0-9a-f]:/, // link-local
];

/** Takes the `hostname` of a `URL`, which already turned forms like 0x7f000001 into 127.0.0.1. */
export function isPrivateHost(host: string): boolean {
  // It keeps the brackets around an IPv6 address and the final dot of "localhost.".
  const hostname = host.toLowerCase().replace(/^\[|\]$|\.$/g, "");
  return (
    PRIVATE_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".localhost") ||
    hostname.includes("%") ||
    PRIVATE_IP_PATTERNS.some((re) => re.test(hostname))
  );
}

const ALLOWED_PORTS = new Set(["", "80", "443", "8080", "8443"]);

export type WebhookUrlError =
  | "invalid_url"
  | "invalid_protocol"
  | "private_host"
  | "blocked_port";

export function validateWebhookUrl(input: string): {
  ok: boolean;
  error?: WebhookUrlError;
  url?: URL;
} {
  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    return { ok: false, error: "invalid_url" };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, error: "invalid_protocol" };
  }

  if (isPrivateHost(parsed.hostname)) {
    return { ok: false, error: "private_host" };
  }

  if (!ALLOWED_PORTS.has(parsed.port)) {
    return { ok: false, error: "blocked_port" };
  }

  return { ok: true, url: parsed };
}

export function describeWebhookUrlError(error: WebhookUrlError): string {
  switch (error) {
    case "invalid_url":
      return "Webhook URL is malformed";
    case "invalid_protocol":
      return "Webhook URL must use http or https";
    case "private_host":
      return "Webhook URL points to a private or loopback address";
    case "blocked_port":
      return "Webhook URL uses a blocked port";
  }
}
