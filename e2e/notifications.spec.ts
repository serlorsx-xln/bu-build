import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const NICHA_EMAIL = "nicha.j@bu.ac.th";

test.describe("Notifications", () => {
  test("shows UserDisplayName pattern for actor notifications", async ({
    page,
  }) => {
    await loginWithOtp(page, NICHA_EMAIL);
    await page.goto("/notifications");
    await expect(page.getByRole("heading", { name: /Notifications/i })).toBeVisible({
      timeout: 15_000,
    });

    await expect(page.getByText(/@krit/i).first()).toBeVisible();
    await expect(page.getByText(/@ploy/i).first()).toBeVisible();
  });
});
