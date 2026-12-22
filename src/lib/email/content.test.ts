import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/config";
import { digestEmail, engagementEmail, otpEmail } from "./content";
import { renderEmail } from "./template";
import { toLocale } from "./translator";

const actor = { name: "Ploy <b>T</b>", username: "ploy" };

describe("emails", () => {
  it.each(locales)("renders every email in %s without missing copy", async (locale) => {
    const emails = await Promise.all([
      otpEmail(locale, "482913"),
      engagementEmail(locale, { kind: "interest", project: { title: "BU Eats" }, actor }),
      engagementEmail(locale, {
        kind: "request",
        project: { title: "BU Eats" },
        actor,
        type: "JOIN",
        roleWanted: "designer",
        message: "Hello",
      }),
      digestEmail(locale, [{ title: "BU Eats", slug: "bu-eats", requests: 2, interests: 1, comments: 0 }]),
    ]);
    for (const { subject, content } of emails) {
      const { html, text } = renderEmail(content);
      expect(subject).not.toBe("");
      expect(html).toContain(`lang="${locale}"`);
      // next-intl falls back to the key path when a message is missing.
      expect(`${subject}${html}${text}`).not.toMatch(/\b(email|notificationMessages|brand)\.[a-z]+/i);
    }
  });

  it("escapes what people type", async () => {
    const { content } = await engagementEmail("en", {
      kind: "request",
      project: { title: "<script>alert(1)</script>" },
      actor,
      type: "OFFER_HELP",
      roleWanted: null,
      message: '<img src=x onerror="alert(1)">',
    });
    const { html } = renderEmail(content);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<b>T</b>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("puts the code in the subject, the HTML and the plain text", async () => {
    const { subject, content } = await otpEmail("th", "482913");
    const { html, text } = renderEmail(content);
    expect(subject).toContain("482913");
    expect(html).toContain("482913");
    expect(text).toContain("482913");
  });

  it("falls back to the default language for unknown locales", () => {
    expect(toLocale("fr")).toBe("en");
    expect(toLocale(null)).toBe("en");
    expect(toLocale("ja")).toBe("ja");
  });
});
