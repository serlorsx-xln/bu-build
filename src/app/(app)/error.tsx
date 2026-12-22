"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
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
      <span className="mb-5 flex size-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-soft">
        <TriangleAlert className="size-5" />
      </span>
      <h1 className="text-[1.375rem] font-semibold tracking-[-0.02em]">{t("genericTitle")}</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{t("genericBody")}</p>
      <Button onClick={reset} variant="outline" className="mt-6">
        <RefreshCw className="size-4" /> {t("retry")}
      </Button>
    </div>
  );
}
