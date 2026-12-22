"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2, MessageSquare } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { startConversationAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function MessageButton({
  targetUserId,
  label,
  variant,
  size,
  className,
  iconOnly = false,
}: {
  targetUserId: string;
  label?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  /** Icon button; the label becomes the accessible name and tooltip. */
  iconOnly?: boolean;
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
      variant={variant}
      size={size}
      className={className}
      aria-label={iconOnly ? (label ?? t("message")) : undefined}
      title={iconOnly ? (label ?? t("message")) : undefined}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <MessageSquare className="size-4" />
      )}
      {!iconOnly && (label ?? t("message"))}
    </Button>
  );
}
