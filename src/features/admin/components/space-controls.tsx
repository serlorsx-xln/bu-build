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
import { adminDeleteSpaceAction } from "@/features/admin/actions";
import { useAdminAction } from "@/hooks/use-admin-action";

export function SpaceControls({ spaceId }: { spaceId: string }) {
  const t = useTranslations("admin.space");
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
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() =>
            act(() => adminDeleteSpaceAction(spaceId), t("deleted"))
          }
        >
          {t("delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
