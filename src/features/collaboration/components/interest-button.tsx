"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toggleInterestAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function InterestButton({
  projectId,
  initialInterested,
  initialCount,
}: {
  projectId: string;
  initialInterested: boolean;
  initialCount: number;
}) {
  const t = useTranslations("collab");
  const { handleResult } = useActionToast();
  const [interested, setInterested] = React.useState(initialInterested);
  const [count, setCount] = React.useState(initialCount);
  const [pending, start] = React.useTransition();

  function toggle() {
    // optimistic
    const next = !interested;
    setInterested(next);
    setCount((c) => c + (next ? 1 : -1));
    start(async () => {
      const res = await toggleInterestAction(projectId);
      if (!handleResult(res)) {
        setInterested(!next);
        setCount((c) => c + (next ? -1 : 1));
      }
    });
  }

  return (
    <Button
      variant={interested ? "default" : "outline"}
      onClick={toggle}
      disabled={pending}
    >
      <Bookmark className={cn("size-4", interested && "fill-current")} />
      {t("interested")}
      <span className="ml-1 text-xs opacity-70">{count}</span>
    </Button>
  );
}
