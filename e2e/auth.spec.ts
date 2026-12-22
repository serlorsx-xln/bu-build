import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { completeOnboarding, loginWithOtp } from "./helpers/auth";

const E2E_NEW_EMAIL = "e2e-new@bu.ac.th";

test.describe("Auth", () => {
  test.beforeEach(async () => {
    // Each project (desktop, mobile) onboards the same fresh user, so drop the
    // one the previous project created.
    const db = new PrismaClient({
      datasources: {
        db: {
          url:
            process.env.DATABASE_URL ??
            "postgresql://postgres:postgres@localhost:5432/bubuild",
        },
      },
    });
    try {
      await db.user.deleteMany({ where: { email: E2E_NEW_EMAIL } });
    } finally {
      await db.$disconnect();
    }
  });

  test("OTP login and onboarding", async ({ page }) => {
    await loginWithOtp(page, E2E_NEW_EMAIL);
    await completeOnboarding(page);
    await expect(page).toHaveURL(/\/feed/);
  });
});
