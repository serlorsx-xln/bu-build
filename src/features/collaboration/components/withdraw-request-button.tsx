"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { withdrawRequestAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function WithdrawRequestButton({ requestId }: { requestId: string }) {
  const router = useRouter();
  const t = useTranslations("collab");
  const { handleResult } = useActionToast();
  const [pending, start] = React.useTransition();

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await withdrawRequestAction(requestId);
          if (!handleResult(res)) return;
          toast.success(t("withdrawn"));
          router.refresh();
        })
      }
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {t("withdraw")}
    </Button>
  );
}
