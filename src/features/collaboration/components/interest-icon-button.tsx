"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toggleInterestAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function InterestIconButton({
  projectId,
  initialInterested = false,
  showCount,
  variant = "inline",
  className,
}: {
  projectId: string;
  initialInterested?: boolean;
  showCount?: number;
  /** "box": stacked icon + count tile, the primary signal on feed rows. */
  variant?: "inline" | "box";
  className?: string;
}) {
  const t = useTranslations("collab");
  const { handleResult } = useActionToast();
  const [interested, setInterested] = React.useState(initialInterested);
  const [count, setCount] = React.useState(showCount ?? 0);
  const [pending, start] = React.useTransition();
  const [punch, setPunch] = React.useState(false);

  React.useEffect(() => {
    setInterested(initialInterested);
  }, [initialInterested]);

  React.useEffect(() => {
    if (showCount !== undefined) setCount(showCount);
  }, [showCount]);

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = !interested;
    setInterested(next);
    setCount((c) => Math.max(0, next ? c + 1 : c - 1));
    if (next) {
      setPunch(true);
      window.setTimeout(() => setPunch(false), 400);
    }
    start(async () => {
      const res = await toggleInterestAction(projectId);
      if (!handleResult(res)) {
        setInterested(!next);
        setCount((c) => Math.max(0, next ? c - 1 : c + 1));
        setPunch(false);
      }
    });
  }

  const label = interested ? t("interestedActive") : t("interested");

  if (variant === "box") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={interested}
        aria-label={label}
        title={label}
        data-testid="interest-toggle"
        className={cn(
          "relative z-10 flex h-12 w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border bg-card text-xs font-semibold tabular-nums transition-[border-color,background-color,color,transform] active:scale-95 disabled:opacity-70",
          interested
            ? "border-brand bg-brand-soft text-brand-ink"
            : "border-border text-foreground hover:border-border-strong",
          className,
        )}
      >
        <Pin
          className={cn("size-4 origin-top", interested && "fill-current", punch && "pin-punch")}
          strokeWidth={2}
        />
        {count > 0 && count}
      </button>
    );
  }

  return (
    <span className="relative z-10 inline-flex items-center">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={toggle}
        disabled={pending}
        aria-label={interested ? t("interestedActive") : t("interested")}
        title={interested ? t("interestedActive") : t("interested")}
        className={cn("-my-1 size-7", interested && "text-brand-ink hover:text-brand-ink")}
        data-testid="interest-toggle"
      >
        <Pin
          className={cn(
            "size-3.5 origin-top",
            interested && "fill-current",
            punch && "pin-punch",
          )}
        />
      </Button>
      {showCount !== undefined && count > 0 && <span className="tabular-nums">{count}</span>}
    </span>
  );
}
