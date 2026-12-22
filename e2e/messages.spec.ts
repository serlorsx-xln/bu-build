import { test, expect } from "@playwright/test";
import { loginWithOtp } from "./helpers/auth";
import { getE2EConversationId } from "./helpers/messages";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";

function chatPane(page: import("@playwright/test").Page) {
  return page
    .getByPlaceholder(/Write a message/i)
    .locator("xpath=ancestor::main[1]");
}

function chatHeader(pane: ReturnType<typeof chatPane>) {
  return pane.locator('a[href^="/u/"]');
}

async function openConversation(page: import("@playwright/test").Page) {
  const conversationId = getE2EConversationId();
  await loginWithOtp(page, E2E_READY_EMAIL);
  await page.goto(`/messages/${conversationId}`);
  await expect(page.getByPlaceholder(/Write a message/i)).toBeVisible({
    timeout: 15_000,
  });
}

test.describe("Messages layout", () => {
  test("desktop — header and composer stay in viewport with long thread", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "desktop project only");

    await openConversation(page);

    const pane = chatPane(page);
    const header = chatHeader(pane);
    await expect(header).toBeVisible();
    await expect(header).toContainText(/Nicha Jaroenkit/i);
    await expect(header).toContainText(/@nicha/i);

    const composer = page.getByPlaceholder(/Write a message/i);
    await expect(composer).toBeInViewport();

    const longBubble = pane.getByText(/^846219/).first();
    await expect(longBubble).toBeVisible();

    const thread = longBubble.locator(
      "xpath=ancestor::div[contains(@class,'overflow-y-auto')][1]",
    );
    await thread.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });

    await expect(header).toBeInViewport();
    await expect(composer).toBeInViewport();

    const pageScroll = await page.evaluate(
      () => document.documentElement.scrollTop,
    );
    expect(pageScroll).toBe(0);
  });

  test("desktop — list and thread scroll independently", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "desktop project only");

    await openConversation(page);

    const pane = chatPane(page);
    const header = chatHeader(pane);
    await expect(header).toBeVisible();

    const list = page.locator("main aside .overflow-y-auto");
    await list.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    await expect(header).toBeInViewport();

    const longBubble = pane.getByText(/^846219/).first();
    const thread = longBubble.locator(
      "xpath=ancestor::div[contains(@class,'overflow-y-auto')][1]",
    );
    await thread.evaluate((el) => {
      el.scrollTop = 0;
    });
    await expect(
      page.locator("main aside").getByRole("link").filter({ hasText: /Nicha/i }).first(),
    ).toBeVisible();
  });

  test("mobile — composer sits above bottom nav, header survives thread scroll", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "mobile project only");

    await openConversation(page);

    const pane = chatPane(page);
    const composer = page.getByPlaceholder(/Write a message/i);
    await expect(composer).toBeInViewport();

    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();
    const composerBox = await composer.boundingBox();
    expect(composerBox).not.toBeNull();
    expect(composerBox!.y + composerBox!.height).toBeLessThan(
      viewport!.height - 40,
    );

    const header = chatHeader(pane);
    const longBubble = pane.getByText(/^846219/).first();
    const thread = longBubble.locator(
      "xpath=ancestor::div[contains(@class,'overflow-y-auto')][1]",
    );
    await thread.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });

    await expect(header).toBeInViewport();
    await expect(composer).toBeInViewport();
  });
});
