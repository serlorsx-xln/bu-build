import type { Page } from "@playwright/test";

export const E2E_OTP = "123456";

export async function loginWithOtp(page: Page, email: string) {
  await page.goto("/");
  await page.getByLabel("University email").fill(email);
  await page.getByRole("button", { name: /Send code/i }).click();

  const codeInput = page.getByLabel("Verification code");
  try {
    await codeInput.waitFor({ timeout: 15_000 });
  } catch {
    throw new Error(
      `OTP code input did not appear for ${email} — likely rate limited`,
    );
  }

  await codeInput.fill(E2E_OTP);
  await page.getByRole("button", { name: /Verify and continue/i }).click();
  await page.waitForURL(/\/(feed|onboarding)/, { timeout: 15_000 });
}

export async function completeOnboarding(page: Page) {
  await page.waitForURL(/\/onboarding/, { timeout: 15_000 });
  await page.getByLabel("Display name").fill("E2E Tester");
  await page.getByLabel(/Username/i).fill("e2etester");
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Continue/i }).click();
  await page.getByLabel("Bio").fill("Building things for E2E tests");
  await page.getByRole("button", { name: /Continue/i }).click();
  await page.getByRole("button", { name: /Finish setup/i }).click();
  await page.waitForURL(/\/feed/, { timeout: 15_000 });
}
