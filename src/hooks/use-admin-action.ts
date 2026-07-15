"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useActionToast } from "@/hooks/use-action-toast";
import type { ActionResult } from "@/lib/action";

export function useAdminAction() {
  const router = useRouter();
  const { handleResult } = useActionToast();
  const [pending, start] = React.useTransition();

  const act = (
    fn: () => Promise<ActionResult<unknown>>,
    successMsg: string,
  ) =>
    start(async () => {
      const res = await fn();
      if (!handleResult(res)) return;
      toast.success(successMsg);
      router.refresh();
    });

  return { pending, act };
}
