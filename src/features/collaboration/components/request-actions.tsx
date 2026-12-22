"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { respondToRequestAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function RequestActions({ requestId }: { requestId: string }) {
  const router = useRouter();
  const t = useTranslations("collab");
  const { handleResult } = useActionToast();
  const [pending, start] = React.useTransition();

  function respond(decision: "ACCEPTED" | "DECLINED") {
    start(async () => {
      const res = await respondToRequestAction(requestId, decision);
      if (!handleResult(res)) return;
      const conversationId = res.ok ? res.data?.conversationId : null;
      if (decision === "ACCEPTED" && conversationId) {
        toast.success(t("acceptedHandoff"), {
          action: {
            label: t("openChat"),
            onClick: () => router.push(`/messages/${conversationId}`),
          },
        });
      } else {
        toast.success(decision === "ACCEPTED" ? t("accepted") : t("declined"));
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" onClick={() => respond("ACCEPTED")} disabled={pending}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Check className="size-4" />
        )}
        {t("accept")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => respond("DECLINED")}
        disabled={pending}
      >
        <X className="size-4" /> {t("decline")}
      </Button>
    </div>
  );
}
