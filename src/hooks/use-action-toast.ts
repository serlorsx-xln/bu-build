"use client";

import { toast } from "sonner";
import type { ActionResult } from "@/lib/action";

export function useActionToast() {
  return {
    handleResult<T>(
      res: ActionResult<T>,
      onSuccess?: (data: T) => void,
    ): res is { ok: true; data: T } {
      if (!res.ok) {
        toast.error(res.error);
        return false;
      }
      onSuccess?.(res.data);
      return true;
    },
  };
}
