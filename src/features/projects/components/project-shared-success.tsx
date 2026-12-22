"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, CheckCircle2, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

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
    <div className="mx-auto max-w-lg py-4 sm:py-8">
      <div className="flex flex-col items-center text-center">
        <span className="relative flex size-12 items-center justify-center rounded-full bg-success/12 text-success">
          <span className="absolute inset-0 animate-ping rounded-full bg-success/20 [animation-iteration-count:2]" />
          <CheckCircle2 className="relative size-6" />
        </span>
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {t("liveStamp")}
        </p>
        <h1 className="mt-2 break-words text-[1.625rem] font-semibold leading-tight tracking-[-0.022em] sm:text-[1.875rem]">
          {title}
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-5 shadow-soft">
      <p className="text-sm leading-relaxed text-foreground">
        {matchCount > 0
          ? t("matchNotify", { count: matchCount })
          : t("matchNotifyNone")}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t("tip")}</p>
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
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
    </div>
  );
}
