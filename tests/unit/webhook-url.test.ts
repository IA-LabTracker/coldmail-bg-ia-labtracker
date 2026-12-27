import { describe, expect, it } from "vitest";
import { validateWebhookUrl } from "@/lib/validateWebhookUrl";

// The server calls this address, so it can't be a way into its own network.
describe("webhook address", () => {
  it.each([
    "https://n8n.example.com/webhook/abc",
    "http://example.com/hook",
    "https://example.com:8443/hook",
    "https://172.32.0.1/hook",
    "https://[2606:4700:4700::1111]/hook",
  ])("accepts %s", (url) => {
    expect(validateWebhookUrl(url).ok).toBe(true);
  });

  it.each([
    ["this computer by name", "http://localhost/hook"],
    ["this computer by name, with a final dot", "http://localhost./hook"],
    ["a name under localhost", "http://admin.localhost/hook"],
    ["this computer by address", "http://127.0.0.1/hook"],
    ["this computer as one number", "http://2130706433/hook"],
    ["this computer in hexadecimal", "http://0x7f000001/hook"],
    ["any address", "http://0.0.0.0/hook"],
    ["a private network", "http://10.1.2.3/hook"],
    ["a home network", "http://192.168.0.10/hook"],
    ["a private range that starts at 172.16", "http://172.16.0.1/hook"],
    ["a carrier network", "http://100.64.0.1/hook"],
    ["the cloud's credentials service", "http://169.254.169.254/latest/meta-data"],
    ["this computer in IPv6", "http://[::1]/hook"],
    ["any address in IPv6", "http://[::]/hook"],
    ["this computer, IPv4 inside IPv6", "http://[::ffff:127.0.0.1]/hook"],
    ["the credentials service, IPv4 inside IPv6", "http://[::ffff:169.254.169.254]/hook"],
    ["a link-local IPv6 address", "http://[fe80::1]/hook"],
    ["a private IPv6 address", "http://[fd12:3456::1]/hook"],
  ])("rejects %s", (_case, url) => {
    expect(validateWebhookUrl(url)).toMatchObject({ ok: false, error: "private_host" });
  });

  it("rejects other protocols, unusual ports and text that isn't an address", () => {
    expect(validateWebhookUrl("file:///etc/passwd").error).toBe("invalid_protocol");
    expect(validateWebhookUrl("https://example.com:22/").error).toBe("blocked_port");
    expect(validateWebhookUrl("example.com/hook").error).toBe("invalid_url");
  });
});
