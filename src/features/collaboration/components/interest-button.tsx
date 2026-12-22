"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toggleInterestAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function InterestButton({
  projectId,
  initialInterested,
  initialCount,
  className,
}: {
  projectId: string;
  initialInterested: boolean;
  initialCount: number;
  className?: string;
}) {
  const t = useTranslations("collab");
  const { handleResult } = useActionToast();
  const [interested, setInterested] = React.useState(initialInterested);
  const [count, setCount] = React.useState(initialCount);
  const [pending, start] = React.useTransition();
  const [punch, setPunch] = React.useState(false);

  function toggle() {
    const next = !interested;
    setInterested(next);
    setCount((c) => c + (next ? 1 : -1));
    if (next) {
      setPunch(true);
      window.setTimeout(() => setPunch(false), 400);
    }
    start(async () => {
      const res = await toggleInterestAction(projectId);
      if (!handleResult(res)) {
        setInterested(!next);
        setCount((c) => c + (next ? -1 : 1));
        setPunch(false);
      }
    });
  }

  return (
    <Button
      variant="outline"
      onClick={toggle}
      disabled={pending}
      aria-pressed={interested}
      className={cn(
        interested && "border-brand/50 bg-brand-soft/60 text-brand-ink hover:bg-brand-soft",
        className,
      )}
    >
      <Pin
        className={cn(
          "size-4 origin-top",
          interested && "fill-current -rotate-12",
          punch && "pin-punch",
        )}
      />
      {t("interested")}
      {count > 0 && <span className="tabular-nums text-xs opacity-70">{count}</span>}
    </Button>
  );
}
