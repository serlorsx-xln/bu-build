import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";

test.describe("Interest", () => {
  test("logged-in user can toggle interest on a feed card", async ({ page }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/feed");
    const toggle = page.getByTestId("interest-toggle").first();
    await expect(toggle).toBeVisible({ timeout: 15_000 });

    const icon = toggle.locator("svg");
    const wasInterested = await icon.evaluate((el) =>
      el.classList.contains("fill-current"),
    );

    await toggle.click();
    if (wasInterested) {
      await expect(icon).not.toHaveClass(/fill-current/);
      await toggle.click();
      await expect(icon).toHaveClass(/fill-current/);
    } else {
      await expect(icon).toHaveClass(/fill-current/);
      await toggle.click();
      await expect(icon).not.toHaveClass(/fill-current/);
    }
  });
});
