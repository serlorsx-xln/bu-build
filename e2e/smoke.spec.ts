import { test, expect } from "@playwright/test";

test.describe("Smoke", () => {
  test("health endpoint returns ok", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.db).toBe("connected");
  });

  test("guest can browse feed", async ({ page }) => {
    await page.goto("/feed");
    await expect(page).toHaveURL(/\/feed/);
    await expect(page.locator("main")).toBeVisible();
  });

  test("manifest is served", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.ok()).toBeTruthy();
    const manifest = await res.json();
    expect(manifest.name).toBeTruthy();
    expect(manifest.start_url).toBe("/feed");
  });

  test("service worker is registered", async ({ page }) => {
    await page.goto("/feed");
    // Registration happens after load, so wait for it instead of racing it.
    const registered = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const ready = navigator.serviceWorker.ready.then(() => true);
      const timeout = new Promise<boolean>((r) => setTimeout(() => r(false), 10_000));
      return Promise.race([ready, timeout]);
    });
    expect(registered).toBe(true);
  });
});
