import { getTranslations } from "next-intl/server";
import type { AuthError } from "@/lib/auth/guards";

const AUTH_ERROR_KEYS: Record<AuthError["code"], string> = {
  UNAUTHENTICATED: "mustSignIn",
  FORBIDDEN: "forbidden",
  STUDENTS_ONLY: "studentsOnly",
  UNVERIFIED: "unverified",
  SUSPENDED: "suspended",
  BANNED: "banned",
  NO_PROFILE: "noProfile",
};

export async function translateAuthError(code: AuthError["code"]): Promise<string> {
  const t = await getTranslations("auth.errors");
  return t(AUTH_ERROR_KEYS[code] as "mustSignIn");
}

export type ValidationMsg = (
  key: string,
  values?: Record<string, string | number>,
) => string;

export async function getValidationMsg(): Promise<ValidationMsg> {
  const t = await getTranslations("validation");
  return (key, values) => t(key as "summary", values);
}

/** Resolve a translated action error message. */
export async function actionError(
  key: string,
  values?: Record<string, string | number>,
): Promise<string> {
  const t = await getTranslations("errors.action");
  return t(key as "notFound", values);
}
