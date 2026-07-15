"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Flag, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldError } from "@/components/field-error";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { REPORT_REASONS } from "../schema";
import { createReportAction } from "../actions";
import type { ReportTargetType } from "@prisma/client";

export function ReportDialog({
  targetType,
  targetId,
  trigger,
}: {
  targetType: ReportTargetType;
  targetId: string;
  trigger?: React.ReactNode;
}) {
  const t = useTranslations("report");
  const common = useTranslations("common");
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState<string>("");
  const [details, setDetails] = React.useState("");
  const [pending, start] = React.useTransition();
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  function submit() {
    if (!reason) {
      applyResult({
        ok: false,
        error: t("reasonRequired"),
        fieldErrors: { reason: [t("reasonRequired")] },
      });
      return;
    }
    start(async () => {
      const res = await createReportAction({
        targetType,
        targetId,
        reason,
        details,
      });
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(t("submitted"));
      setOpen(false);
      setReason("");
      setDetails("");
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="icon-sm" aria-label={t("title")}>
            <Flag className="size-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("subtitle")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Select
              value={reason}
              onValueChange={(v) => {
                clear("reason");
                setReason(v);
              }}
            >
              <SelectTrigger {...fieldProps("reason")}>
                <SelectValue placeholder={t("reasonLabel")} />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {t(`reasons.${r}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errorMessage("reason")} field="reason" />
          </div>
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={`${t("reasonPlaceholder")} (${common("optional")})`}
            maxLength={1000}
          />
          <Button onClick={submit} disabled={pending} className="w-full">
            {pending && <Loader2 className="size-4 animate-spin" />}
            {t("submit")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
