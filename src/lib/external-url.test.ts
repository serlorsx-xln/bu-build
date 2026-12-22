import { describe, expect, it } from "vitest";
import { externalWebsite, profileLinkHref, socialLinkField } from "./external-url";

const v = ((key: string) => key) as Parameters<typeof externalWebsite>[0];

describe("profileLinkHref", () => {
  it("maps bare handles to the network profile", () => {
    expect(profileLinkHref("github", "octocat")).toBe("https://github.com/octocat");
    expect(profileLinkHref("linkedin", "jane-doe")).toBe("https://www.linkedin.com/in/jane-doe");
  });

  it("keeps full http(s) URLs", () => {
    expect(profileLinkHref("website", "https://example.org/me")).toBe("https://example.org/me");
  });

  it("rejects anything that is not a web link", () => {
    expect(profileLinkHref("website", "javascript:alert(1)")).toBeNull();
    expect(profileLinkHref("website", "mysite")).toBeNull();
  });
});

describe("link schemas", () => {
  it("only accepts http(s) websites", () => {
    expect(externalWebsite(v).safeParse("https://example.org").success).toBe(true);
    expect(externalWebsite(v).safeParse("javascript:alert(1)").success).toBe(false);
    expect(externalWebsite(v).safeParse("").success).toBe(true);
  });

  it("accepts a handle or an http(s) URL for socials", () => {
    expect(socialLinkField(v).safeParse("octocat").success).toBe(true);
    expect(socialLinkField(v).safeParse("https://github.com/octocat").success).toBe(true);
    expect(socialLinkField(v).safeParse("javascript:alert(1)").success).toBe(false);
  });
});
