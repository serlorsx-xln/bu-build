"use client";

import { useTranslations } from "next-intl";
import { MoreHorizontal, Pin, PinOff, Star, StarOff } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  adminDeleteProjectAction,
  setProjectFeaturedAction,
  setProjectPinnedAction,
  setProjectStatusAction,
} from "@/features/admin/actions";
import { useAdminAction } from "@/hooks/use-admin-action";
import type { ProjectStatus } from "@prisma/client";

export function ProjectControls({
  projectId,
  status,
  featuredAt,
  pinnedUntil,
}: {
  projectId: string;
  status: ProjectStatus;
  featuredAt?: Date | null;
  pinnedUntil?: Date | null;
}) {
  const t = useTranslations("admin.project");
  const { pending, act } = useAdminAction();
  const setStatus = (s: ProjectStatus) =>
    act(() => setProjectStatusAction(projectId, s), t(`status.${s}`));

  const isFeatured = Boolean(featuredAt);
  const isPinned = pinnedUntil ? pinnedUntil > new Date() : false;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" disabled={pending} aria-label={t("filter")}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {status !== "PUBLISHED" && (
          <DropdownMenuItem onClick={() => setStatus("PUBLISHED")}>
            {t("status.PUBLISHED")}
          </DropdownMenuItem>
        )}
        {status !== "ARCHIVED" && (
          <DropdownMenuItem onClick={() => setStatus("ARCHIVED")}>
            {t("status.ARCHIVED")}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() =>
            act(
              () => setProjectFeaturedAction(projectId, !isFeatured),
              isFeatured ? t("unfeature") : t("feature"),
            )
          }
        >
          {isFeatured ? (
            <>
              <StarOff className="size-4" /> {t("unfeature")}
            </>
          ) : (
            <>
              <Star className="size-4" /> {t("feature")}
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            act(
              () => setProjectPinnedAction(projectId, !isPinned),
              isPinned ? t("unpin") : t("pin"),
            )
          }
        >
          {isPinned ? (
            <>
              <PinOff className="size-4" /> {t("unpin")}
            </>
          ) : (
            <>
              <Pin className="size-4" /> {t("pin")}
            </>
          )}
        </DropdownMenuItem>
        {status !== "REMOVED" && (
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() =>
              act(() => adminDeleteProjectAction(projectId), t("remove"))
            }
          >
            {t("remove")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
