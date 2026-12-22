import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

// The seed builds the demo inbox around the admin account.
const ADMIN_EMAIL = "admin@bu.ac.th";

test.describe("Notifications", () => {
  test("shows UserDisplayName pattern for actor notifications", async ({
    page,
  }) => {
    await loginWithOtp(page, ADMIN_EMAIL);
    await page.goto("/notifications");
    await expect(page.getByRole("heading", { name: /Notifications/i })).toBeVisible({
      timeout: 15_000,
    });

    await expect(page.getByText(/@krit/i).first()).toBeVisible();
    await expect(page.getByText(/@ploy/i).first()).toBeVisible();
  });
});
