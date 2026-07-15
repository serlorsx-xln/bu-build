import { ZodError } from "zod";
import { getTranslations } from "next-intl/server";
import { AuthError } from "@/lib/auth/guards";
import { translateAuthError } from "@/i18n/server-messages";
import { zodFieldErrors } from "@/lib/form-errors";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string; fieldErrors?: Record<string, string[]> };

export async function runAction<T>(
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  const t = await getTranslations("errors");
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (e) {
    if (e instanceof ZodError) {
      const fieldErrors = zodFieldErrors(e);
      return {
        ok: false,
        error: t("validationSummary"),
        code: "VALIDATION",
        fieldErrors,
      };
    }
    if (e instanceof AuthError) {
      return {
        ok: false,
        error: await translateAuthError(e.code),
        code: e.code,
      };
    }
    if (e instanceof Error && e.message) {
      return { ok: false, error: e.message };
    }
    console.error("[action error]", e);
    return { ok: false, error: t("genericBody") };
  }
}
