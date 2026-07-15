"use client";

import { useTranslations } from "next-intl";
import { roleTranslationKey } from "@/lib/role-label";

export function RoleLabel({ role }: { role: string }) {
  const t = useTranslations("project.roles");
  const key = roleTranslationKey(role);
  if (key) {
    return <>{t(key as "developer")}</>;
  }
  return <>{role}</>;
}
