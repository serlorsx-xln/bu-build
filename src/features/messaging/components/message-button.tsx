"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startConversationAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function MessageButton({
  targetUserId,
  label,
}: {
  targetUserId: string;
  label?: string;
}) {
  const router = useRouter();
  const t = useTranslations("messages");
  const { handleResult } = useActionToast();
  const [pending, start] = React.useTransition();

  return (
    <Button
      onClick={() =>
        start(async () => {
          const res = await startConversationAction(targetUserId);
          if (!handleResult(res)) return;
          router.push(`/messages/${res.data.conversationId}`);
        })
      }
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <MessageSquare className="size-4" />
      )}
      {label ?? t("message")}
    </Button>
  );
}
