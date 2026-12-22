import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const ADMIN_EMAIL = "admin@bu.ac.th";

test.describe("Admin", () => {
  test("admin can access dashboard", async ({ page }) => {
    await loginWithOtp(page, ADMIN_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Admin", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Overview" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Users" }).first()).toBeVisible();
  });

  test("admin can feature and pin a project", async ({ page }) => {
    await loginWithOtp(page, ADMIN_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/admin/projects");
    const row = page.getByRole("row").filter({ hasText: /StudyBuddy|Published/i }).first();
    await expect(row).toBeVisible();

    // Earlier runs (or the other project) may have left this row featured
    // or pinned; reset it first so the test is order independent.
    async function ensureOff(onLabel: RegExp, offLabel: RegExp) {
      await row.getByRole("button").last().click();
      const off = page.getByRole("menuitem", { name: offLabel });
      if (await off.isVisible()) {
        await off.click();
        await row.getByRole("button").last().click();
        await expect(page.getByRole("menuitem", { name: onLabel })).toBeVisible({ timeout: 10_000 });
      }
      await page.getByRole("menuitem", { name: onLabel }).click();
    }

    await ensureOff(/Feature on feed/i, /Remove from featured/i);
    await expect(row).toContainText(/featured/i, { timeout: 10_000 });

    await ensureOff(/Pin to top/i, /Unpin/i);
    await expect(row).toContainText(/pinned/i, { timeout: 10_000 });
  });
});
