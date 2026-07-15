import { test, expect } from "@playwright/test";
import { completeOnboarding, loginWithOtp } from "./helpers/auth";

const E2E_NEW_EMAIL = "e2e-new@bu.ac.th";

test.describe("Auth", () => {
  test("OTP login and onboarding", async ({ page }) => {
    await loginWithOtp(page, E2E_NEW_EMAIL);
    await completeOnboarding(page);
    await expect(page).toHaveURL(/\/feed/);
  });
});
