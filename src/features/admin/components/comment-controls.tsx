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
import {
  adminRemoveCommentAction,
  adminRestoreCommentAction,
} from "@/features/admin/actions";
import { useAdminAction } from "@/hooks/use-admin-action";

export function CommentControls({
  commentId,
  removed,
}: {
  commentId: string;
  removed: boolean;
}) {
  const t = useTranslations("admin.comment");
  const common = useTranslations("common");
  const { pending, act } = useAdminAction();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" disabled={pending} aria-label={common("moreActions")}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {removed ? (
          <DropdownMenuItem
            onClick={() =>
              act(() => adminRestoreCommentAction(commentId), t("restore"))
            }
          >
            {t("restore")}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() =>
              act(() => adminRemoveCommentAction(commentId), t("remove"))
            }
          >
            {t("remove")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
