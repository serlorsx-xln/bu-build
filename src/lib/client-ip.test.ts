import { describe, expect, it } from "vitest";
import { clientIpFrom, isCloudflareIp } from "./client-ip";

const headers = (h: Record<string, string>) => (name: string) => h[name] ?? null;

describe("isCloudflareIp", () => {
  it("matches Cloudflare v4 and v6 edges", () => {
    expect(isCloudflareIp("172.70.1.2")).toBe(true);
    expect(isCloudflareIp("104.23.255.1")).toBe(true);
    expect(isCloudflareIp("2606:4700:10::6816:1")).toBe(true);
    expect(isCloudflareIp("::ffff:162.158.3.4")).toBe(true);
  });
  it("rejects other addresses", () => {
    expect(isCloudflareIp("203.0.113.10")).toBe(false);
    expect(isCloudflareIp("1.1.1.1")).toBe(false);
    expect(isCloudflareIp("2001:db8::1")).toBe(false);
    expect(isCloudflareIp("not-an-ip")).toBe(false);
  });
});

describe("clientIpFrom", () => {
  it("uses cf-connecting-ip when the peer is a Cloudflare edge", () => {
    expect(
      clientIpFrom(headers({ "x-real-ip": "172.70.1.2", "cf-connecting-ip": "49.228.1.1" })),
    ).toBe("49.228.1.1");
  });
  it("ignores a spoofed cf-connecting-ip from a direct connection", () => {
    expect(
      clientIpFrom(headers({ "x-real-ip": "203.0.113.9", "cf-connecting-ip": "10.0.0.1" })),
    ).toBe("203.0.113.9");
  });
  it("falls back to the last forwarded hop, then local", () => {
    expect(clientIpFrom(headers({ "x-forwarded-for": "1.2.3.4, 203.0.113.9" }))).toBe(
      "203.0.113.9",
    );
    expect(clientIpFrom(headers({}))).toBe("local");
  });
});
