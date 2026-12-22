import { describe, expect, it } from "vitest";
import { cspHeader, SECURITY_HEADERS } from "@/lib/security-headers";

describe("security-headers", () => {
  it("includes core security headers", () => {
    expect(SECURITY_HEADERS["X-Frame-Options"]).toBe("DENY");
    expect(SECURITY_HEADERS["X-Content-Type-Options"]).toBe("nosniff");
  });

  it("builds CSP with upgrade-insecure-requests in prod", () => {
    const prod = cspHeader(true);
    expect(prod).toContain("default-src 'self'");
    expect(prod).toContain("worker-src 'self'");
    expect(prod).toContain("upgrade-insecure-requests");
  });

  it("allows only the Cloudflare analytics beacon as an external script", () => {
    const script = cspHeader(true)
      .split("; ")
      .find((d) => d.startsWith("script-src "));
    expect(script).toBe(
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com",
    );
  });

  it("omits upgrade-insecure-requests in dev CSP", () => {
    const dev = cspHeader(false);
    expect(dev).not.toContain("upgrade-insecure-requests");
  });
});
