import { describe, expect, it, vi, beforeEach } from "vitest";
import { z } from "zod";
import { AuthError } from "@/lib/auth/guards";
import { runAction } from "@/lib/action";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(async () => (key: string) => key),
}));

vi.mock("@/i18n/server-messages", () => ({
  translateAuthError: vi.fn(async (code: string) => `auth:${code}`),
}));

describe("runAction", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns Error message for thrown errors", async () => {
    const res = await runAction(async () => {
      throw new Error("Username taken");
    });
    expect(res).toEqual({ ok: false, error: "Username taken" });
  });

  it("returns validation summary with field errors for ZodError", async () => {
    const res = await runAction(async () => {
      z.object({ name: z.string().min(2) }).parse({ name: "a" });
    });
    expect(res.ok).toBe(false);
    if (res.ok) throw new Error("expected failure");
    expect(res.code).toBe("VALIDATION");
    expect(res.error).toBe("validationSummary");
    expect(res.fieldErrors?.name?.length).toBeGreaterThan(0);
  });

  it("returns translated auth error for AuthError", async () => {
    const res = await runAction(async () => {
      throw new AuthError("UNAUTHENTICATED");
    });
    expect(res).toEqual({
      ok: false,
      error: "auth:UNAUTHENTICATED",
      code: "UNAUTHENTICATED",
    });
  });
});
