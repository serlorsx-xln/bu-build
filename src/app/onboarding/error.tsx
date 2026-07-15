"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function OnboardingError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  return (
    <div className="mx-auto max-w-md space-y-4 py-12 text-center">
      <h2 className="text-title">{t("genericTitle")}</h2>
      <p className="text-sm text-muted-foreground">{t("genericBody")}</p>
      <Button onClick={reset}>{t("retry")}</Button>
    </div>
  );
}
