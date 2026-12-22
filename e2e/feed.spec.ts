import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";

test.describe("Feed layout", () => {
  test("list items keep aligned thumb slots with and without cover", async ({
    page,
  }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.goto("/feed");
    await expect(page.locator("main")).toBeVisible({ timeout: 15_000 });

    const articles = page.getByTestId("feed-list").locator("article");
    await expect(articles.first()).toBeVisible();

    const count = await articles.count();
    expect(count).toBeGreaterThan(0);

    const widths: number[] = [];
    for (let i = 0; i < Math.min(count, 4); i++) {
      const thumb = articles.nth(i).locator("a").first();
      const box = await thumb.boundingBox();
      expect(box).not.toBeNull();
      widths.push(box!.width);
    }

    const first = widths[0]!;
    for (const w of widths) {
      expect(Math.abs(w - first)).toBeLessThan(2);
    }
  });
});
