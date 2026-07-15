"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toggleInterestAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function InterestIconButton({
  projectId,
  initialInterested = false,
  showCount,
}: {
  projectId: string;
  initialInterested?: boolean;
  showCount?: number;
}) {
  const t = useTranslations("collab");
  const { handleResult } = useActionToast();
  const [interested, setInterested] = React.useState(initialInterested);
  const [count, setCount] = React.useState(showCount ?? 0);
  const [pending, start] = React.useTransition();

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
    start(async () => {
      const res = await toggleInterestAction(projectId);
      if (!handleResult(res)) {
        setInterested(!next);
        setCount((c) => Math.max(0, next ? c - 1 : c + 1));
      }
    });
  }

  return (
    <span className="inline-flex items-center gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={toggle}
        disabled={pending}
        aria-label={interested ? t("interestedActive") : t("interested")}
        title={interested ? t("interestedActive") : t("interested")}
        className={cn(interested && "text-primary")}
        data-testid="interest-toggle"
      >
        <Bookmark className={cn("size-3.5", interested && "fill-current")} />
      </Button>
      {showCount !== undefined && <span>{count}</span>}
    </span>
  );
}
