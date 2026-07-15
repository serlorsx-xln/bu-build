import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";

test.describe("Discover layout", () => {
  test("grid cards in a row share similar height", async ({ page }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.setViewportSize({ width: 900, height: 844 });
    await page.goto("/discover");
    await expect(page.locator("main article").first()).toBeVisible({
      timeout: 15_000,
    });

    const cards = page.locator("main article");
    const count = await cards.count();
    expect(count).toBeGreaterThanOrEqual(2);

    const h0 = (await cards.nth(0).boundingBox())!.height;
    const h1 = (await cards.nth(1).boundingBox())!.height;
    expect(Math.abs(h0 - h1)).toBeLessThan(8);
  });
});
