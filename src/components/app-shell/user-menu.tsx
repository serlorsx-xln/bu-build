"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LogOut, Settings, User as UserIcon, Shield } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { formatUserLabel } from "@/lib/user-label";
import { logoutAction } from "@/features/auth/actions";

interface UserMenuProps {
  name: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
  canModerate?: boolean;
}

export function UserMenu({
  name,
  username,
  email,
  avatarUrl,
  canModerate,
}: UserMenuProps) {
  const t = useTranslations("nav");
  const common = useTranslations("common");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={formatUserLabel(name, username)}
        className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
      >
        <UserAvatar
          name={name}
          src={avatarUrl}
          label={formatUserLabel(name, username)}
          className="size-9"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
          <span className="truncate text-sm font-semibold text-foreground">
            <UserDisplayName
              name={name}
              username={username}
              className="truncate"
            />
          </span>
          <span className="truncate text-xs text-muted-foreground">{email}</span>
        </DropdownMenuLabel>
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
              className="flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive focus:text-destructive [&_svg]:text-destructive"
            >
              <LogOut /> {common("signOut")}
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
