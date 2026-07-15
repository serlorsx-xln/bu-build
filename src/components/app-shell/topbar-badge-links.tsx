"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Bell, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRealtimeBadges } from "@/hooks/use-realtime-badges";

export function TopbarBadgeLinks({
  unread,
  unreadMessages = 0,
}: {
  unread: number;
  unreadMessages?: number;
}) {
  const nav = useTranslations("nav");
  const badges = useRealtimeBadges({
    pendingRequests: 0,
    unreadNotifications: unread,
    unreadMessages,
  });

  return (
    <>
      <Button
        asChild
        variant="ghost"
        size="icon-sm"
        className="relative hidden sm:inline-flex"
        aria-label={nav("messages")}
      >
        <Link href="/messages">
          <MessageSquare className="size-[18px]" />
          {badges.unreadMessages > 0 && (
            <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-caption font-medium leading-none text-primary-foreground">
              {badges.unreadMessages > 9 ? "9+" : badges.unreadMessages}
            </span>
          )}
        </Link>
      </Button>
      <Button
        asChild
        variant="ghost"
        size="icon-sm"
        className="relative"
        aria-label={nav("notifications")}
      >
        <Link href="/notifications">
          <Bell className="size-[18px]" />
          {badges.unreadNotifications > 0 && (
            <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-caption font-medium leading-none text-primary-foreground">
              {badges.unreadNotifications > 9
                ? "9+"
                : badges.unreadNotifications}
            </span>
          )}
        </Link>
      </Button>
    </>
  );
}
