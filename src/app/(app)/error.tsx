"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-bold tracking-tight">{t("genericTitle")}</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">{t("genericBody")}</p>
      <Button onClick={reset} className="mt-6">
        <RefreshCw className="size-4" /> {t("retry")}
      </Button>
    </div>
  );
}
