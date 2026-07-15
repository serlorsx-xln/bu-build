"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Check, Loader2, Trash2, UserX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  removeContentAction,
  setUserStatusAction,
  updateReportStatusAction,
} from "../actions";
import { useAdminAction } from "@/hooks/use-admin-action";

export function ReportActions({
  reportId,
  targetType,
  targetId,
  canRemove,
}: {
  reportId: string;
  targetType: string;
  targetId: string;
  canRemove: boolean;
}) {
  const t = useTranslations("admin.report");
  const { pending, act } = useAdminAction();

  return (
    <div className="flex flex-wrap gap-2">
      {canRemove && (
        <Button
          size="sm"
          variant="destructive"
          disabled={pending}
          onClick={() =>
            act(() => removeContentAction(reportId), t("removeContent"))
          }
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Trash2 className="size-4" />
          )}
          {t("removeContent")}
        </Button>
      )}
      {targetType === "USER" && (
        <>
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            asChild
          >
            <Link href={`/admin/users?q=${targetId}`}>{t("viewUser")}</Link>
          </Button>
          <Button
            size="sm"
            variant="destructive"
            disabled={pending}
            onClick={() =>
              act(
                () => setUserStatusAction(targetId, "SUSPENDED"),
                t("userSuspended"),
              )
            }
          >
            <UserX className="size-4" /> {t("suspendUser")}
          </Button>
        </>
      )}
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() =>
          act(
            () => updateReportStatusAction(reportId, "RESOLVED"),
            t("resolved"),
          )
        }
      >
        <Check className="size-4" /> {t("resolve")}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() =>
          act(
            () => updateReportStatusAction(reportId, "DISMISSED"),
            t("dismissed"),
          )
        }
      >
        <X className="size-4" /> {t("dismiss")}
      </Button>
    </div>
  );
}
