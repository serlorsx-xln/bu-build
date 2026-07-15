"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, CheckCircle2, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ProjectSharedSuccess({
  slug,
  title,
  matchCount,
}: {
  slug: string;
  title: string;
  matchCount: number;
}) {
  const t = useTranslations("projectShared");
  const url = `${typeof window !== "undefined" ? window.location.origin : ""}/projects/${slug}`;

  function copyLink() {
    navigator.clipboard.writeText(url).then(
      () => toast.success(t("linkCopied")),
      () => toast.error(t("linkCopyFailed")),
    );
  }

  return (
    <Card className="mx-auto max-w-lg p-8 text-center">
      <CheckCircle2 className="mx-auto mb-4 size-12 text-[var(--success)]" />
      <h1 className="text-title">{t("title")}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {t("subtitle", { title })}
      </p>

      <p className="mt-6 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
        {matchCount > 0
          ? t("matchNotify", { count: matchCount })
          : t("matchNotifyNone")}
      </p>

      <p className="mt-4 text-xs text-muted-foreground">{t("tip")}</p>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button asChild>
          <Link href={`/projects/${slug}`}>
            {t("viewProject")} <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button variant="outline" onClick={copyLink}>
          <Copy className="size-4" /> {t("copyLink")}
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/my-projects">
            <Share2 className="size-4" /> {t("myProjects")}
          </Link>
        </Button>
      </div>
    </Card>
  );
}
