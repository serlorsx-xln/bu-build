import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";

test.describe("Mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("menu badge reflects unread counts", async ({ page }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/feed");
    const menuButton = page.getByRole("button", { name: /menu/i });
    await expect(menuButton).toBeVisible();

    const badge = menuButton.locator("span.rounded-full");
    await expect(badge).toBeVisible({ timeout: 10_000 });
  });
});
