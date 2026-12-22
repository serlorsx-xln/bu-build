"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check, Loader2, Plus, Crown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleSpaceMembershipAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function JoinButton({
  spaceId,
  initialJoined,
  isOwner,
}: {
  spaceId: string;
  initialJoined: boolean;
  isOwner?: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("spaces");
  const { handleResult } = useActionToast();
  const [joined, setJoined] = React.useState(initialJoined);
  const [pending, start] = React.useTransition();

  if (isOwner) {
    return (
      <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[0.8125rem] font-medium text-foreground">
        <Crown className="size-3.5 text-brand-ink" />
        {t("owner")}
      </span>
    );
  }

  function toggle() {
    const next = !joined;
    setJoined(next);
    start(async () => {
      const res = await toggleSpaceMembershipAction(spaceId);
      if (!handleResult(res)) {
        setJoined(!next);
        return;
      }
      toast.success(res.data.joined ? t("joined") : t("leave"));
      router.refresh();
    });
  }

  return (
    <Button
      variant={joined ? "outline" : "default"}
      onClick={toggle}
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : joined ? (
        <Check className="size-4" />
      ) : (
        <Plus className="size-4" />
      )}
      {joined ? t("joined") : t("join")}
    </Button>
  );
}
