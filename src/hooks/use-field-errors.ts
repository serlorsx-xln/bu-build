"use client";

import * as React from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/action";
import { fieldErrorMessages } from "@/lib/form-errors";
import { fieldErrorId } from "@/components/field-error";

export function useFieldErrors() {
  const [errors, setErrors] = React.useState<Record<string, string[]>>({});

  const clear = React.useCallback((field?: string) => {
    if (!field) {
      setErrors({});
      return;
    }
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const applyResult = React.useCallback(
    (res: Extract<ActionResult<unknown>, { ok: false }>) => {
      const next = res.fieldErrors ?? {};
      setErrors(next);
      const details = fieldErrorMessages(next);
      toast.error(res.error, {
        description: details.length > 0 ? details.join(" · ") : undefined,
      });
      const firstKey = Object.keys(next)[0];
      if (firstKey) {
        const id = firstKey.includes(".") ? firstKey.split(".").pop()! : firstKey;
        requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
          document.getElementById(id)?.focus({ preventScroll: true });
        });
      }
    },
    [],
  );

  const fieldProps = React.useCallback(
    (field: string, className?: string) => {
      const errId = errors[field]?.length ? fieldErrorId(field) : undefined;
      return {
        className: cn(
          className,
          errors[field]?.length
            ? "border-destructive ring-2 ring-destructive/25 focus-visible:border-destructive focus-visible:ring-destructive/40"
            : undefined,
        ),
        "aria-invalid": errors[field]?.length ? (true as const) : undefined,
        "aria-describedby": errId,
      };
    },
    [errors],
  );

  const errorMessage = React.useCallback(
    (field: string) => errors[field]?.[0],
    [errors],
  );

  const errorProps = React.useCallback(
    (field: string) => ({
      message: errors[field]?.[0],
      id: errors[field]?.length ? fieldErrorId(field) : undefined,
    }),
    [errors],
  );

  return { errors, clear, applyResult, fieldProps, errorMessage, errorProps, setErrors };
}
