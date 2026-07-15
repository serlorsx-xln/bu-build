import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";

test.describe("Private spaces", () => {
  test("non-member cannot join a private space", async ({ page }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/spaces");
    const privateSpace = page.getByText(/private/i).first();
    if ((await privateSpace.count()) === 0) {
      test.skip(true, "No private space in seed data");
    }

    await privateSpace.click();
    const joinButton = page.getByRole("button", { name: /join/i });
    if ((await joinButton.count()) === 0) {
      test.skip(true, "Join control not available on this space");
    }

    await joinButton.click();
    await expect(page.getByText(/private|cannot join|denied/i)).toBeVisible({
      timeout: 10_000,
    });
  });
});
