"use client";

import { useTranslations } from "next-intl";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { adminWithdrawRequestAction } from "@/features/admin/actions";
import { useAdminAction } from "@/hooks/use-admin-action";

export function RequestControls({
  requestId,
  status,
}: {
  requestId: string;
  status: string;
}) {
  const t = useTranslations("admin.request");
  const { pending, act } = useAdminAction();

  if (status !== "PENDING") return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" disabled={pending} aria-label={t("filter")}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() =>
            act(() => adminWithdrawRequestAction(requestId), t("withdrawn"))
          }
        >
          {t("withdraw")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
