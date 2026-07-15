"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { setUserRoleAction, setUserStatusAction } from "../actions";
import { revokeUserSessionsAction } from "@/features/admin/actions";
import { adminRoleLabel, adminStatusLabel } from "@/lib/admin-user-labels";
import { useAdminAction } from "@/hooks/use-admin-action";
import type { Role, UserStatus } from "@prisma/client";

export function UserControls({
  userId,
  currentRole,
  targetRole,
  isAdmin,
}: {
  userId: string;
  currentRole: Role;
  targetRole: Role;
  isAdmin: boolean;
}) {
  const t = useTranslations("admin.user");
  const common = useTranslations("common");
  const { pending, act } = useAdminAction();

  const canModerateTarget =
    targetRole !== "ADMIN" && (isAdmin || targetRole === "STUDENT");

  const setStatus = (s: UserStatus) =>
    act(() => setUserStatusAction(userId, s), adminStatusLabel(t, s));
  const setRole = (r: Role) =>
    act(() => setUserRoleAction(userId, r), adminRoleLabel(t, r));

  if (!canModerateTarget && !isAdmin) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" disabled={pending} aria-label={common("moreActions")}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canModerateTarget && (
          <>
            <DropdownMenuLabel>{t("status")}</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setStatus("ACTIVE")}>
              {t("statusActive")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatus("SUSPENDED")}>
              {t("statusSuspended")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setStatus("BANNED")}
            >
              {t("statusBanned")}
            </DropdownMenuItem>
          </>
        )}
        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{t("role")}</DropdownMenuLabel>
            {(["STUDENT", "MODERATOR", "ADMIN"] as Role[])
              .filter((r) => r !== currentRole)
              .map((r) => (
                <DropdownMenuItem key={r} onClick={() => setRole(r)}>
                  {adminRoleLabel(t, r)}
                </DropdownMenuItem>
              ))}
          </>
        )}
        {canModerateTarget && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() =>
                act(() => revokeUserSessionsAction(userId), t("revokeSessions"))
              }
            >
              {t("revokeSessions")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
