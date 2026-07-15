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

  it("omits upgrade-insecure-requests in dev CSP", () => {
    const dev = cspHeader(false);
    expect(dev).not.toContain("upgrade-insecure-requests");
  });
});
