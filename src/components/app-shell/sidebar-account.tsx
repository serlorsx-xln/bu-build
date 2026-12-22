"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronsUpDown, LogOut, Settings, Shield, User as UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import { logoutAction } from "@/features/auth/actions";

export function SidebarAccount({
  name,
  username,
  email,
  avatarUrl,
  canModerate,
}: {
  name: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
  canModerate?: boolean;
}) {
  const t = useTranslations("nav");
  const common = useTranslations("common");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent">
        <UserAvatar name={name} src={avatarUrl} className="size-8" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.8125rem] font-medium leading-tight">
            {name}
          </span>
          <span className="block truncate text-xs leading-tight text-muted-foreground">
            @{username}
          </span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-[var(--radix-dropdown-menu-trigger-width)]"
      >
        <DropdownMenuLabel className="truncate font-normal">{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/u/${username}`}>
            <UserIcon /> {t("profile")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings /> {t("settings")}
          </Link>
        </DropdownMenuItem>
        {canModerate && (
          <DropdownMenuItem asChild>
            <Link href="/admin">
              <Shield /> {t("admin")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <form action={logoutAction}>
          <DropdownMenuItem asChild>
            <button
              type="submit"
              className="w-full text-destructive focus:text-destructive [&_svg]:!text-destructive"
            >
              <LogOut /> {common("signOut")}
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
