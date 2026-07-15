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

    await row.getByRole("button").last().click();
    await page.getByRole("menuitem", { name: /Feature on feed/i }).click();
    await expect(row).toContainText(/featured/i, { timeout: 10_000 });

    await row.getByRole("button").last().click();
    await page.getByRole("menuitem", { name: /Pin to top/i }).click();
    await expect(row).toContainText(/pinned/i, { timeout: 10_000 });
  });
});
