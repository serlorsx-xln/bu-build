"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RoleLabel } from "@/components/role-label";
import { createCollabRequestAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";

export function JoinAsRoleButton({
  projectId,
  role,
  disabled,
}: {
  projectId: string;
  role: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("collab");
  const { handleResult } = useActionToast();
  const [pending, start] = React.useTransition();

  function join() {
    start(async () => {
      const res = await createCollabRequestAction({
        projectId,
        type: "JOIN",
        roleWanted: role,
        message: t(`presets.JOIN.0`),
      });
      if (!handleResult(res)) return;
      toast.success(t("requestSent"));
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled || pending}
      onClick={join}
      className="h-7 gap-1 px-2 text-xs"
    >
      {pending ? (
        <Loader2 className="size-3 animate-spin" />
      ) : (
        <>
          {t("joinAsLabel")}{" "}
          <RoleLabel role={role} />
        </>
      )}
    </Button>
  );
}
