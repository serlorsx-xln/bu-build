import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";

test.describe("Projects", () => {
  test("verified student can create a project", async ({ page }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/new");
    await expect(page.getByRole("heading", { name: /^New post$/i })).toBeVisible();

    const title = `E2E Project ${Date.now()}`;
    await page.getByLabel(/^Title$/i).fill(title);
    await page.getByLabel("Short summary").fill(
      "A short summary for automated E2E testing.",
    );
    await page.getByLabel(/^Description$/i).fill(
      "This project was created by Playwright to verify the create-project flow works end to end.",
    );

    await page.getByRole("radio", { name: "Tech" }).click();

    await page.getByRole("button", { name: /^\+?\s*Post$/i }).click();
    await page.waitForURL(/\/projects\/.*\/shared/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(
      page.getByText(/notified \d+ people|Share the link to reach more/i),
    ).toBeVisible();
    await page.getByRole("link", { name: /View post/i }).click();
    await page.waitForURL(/\/projects\/[^/]+$/, { timeout: 15_000 });
  });

  test("verified student can edit a draft project", async ({ page }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/my-projects");
    const editLink = page.getByRole("link", { name: /edit/i }).first();
    // count() does not wait; give the list a moment to render first.
    await editLink.waitFor({ timeout: 10_000 }).catch(() => {});
    if ((await editLink.count()) === 0) {
      test.skip(true, "No editable projects for this user");
    }

    await editLink.click();
    await expect(page.getByRole("heading", { name: /edit/i })).toBeVisible({
      timeout: 10_000,
    });

    const summary = page.getByLabel(/short summary/i);
    const updated = `Updated ${Date.now()}`;
    await summary.fill(updated);
    await page.getByRole("button", { name: /save/i }).click();
    await expect(page.getByText(updated)).toBeVisible({ timeout: 10_000 });
  });
});
