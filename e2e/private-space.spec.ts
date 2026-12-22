import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";
// Created by global-setup; the ready user is not a member.
const PRIVATE_SPACE_SLUG = "e2e-private-space";

test.describe("Private spaces", () => {
  test("non-member cannot see or open a private space", async ({ page }) => {
    await loginWithOtp(page, E2E_READY_EMAIL);
    await page.waitForURL(/\/feed/, { timeout: 15_000 });

    await page.goto("/spaces");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("E2E Private Space")).toHaveCount(0);

    // The route streams (loading.tsx), so the HTTP status is already 200 when
    // notFound() runs; assert on the rendered 404 page instead.
    await page.goto(`/spaces/${PRIVATE_SPACE_SLUG}`);
    await expect(page.getByText("404", { exact: true })).toBeVisible();
    await expect(page.getByText("E2E Private Space")).toHaveCount(0);
  });
});
