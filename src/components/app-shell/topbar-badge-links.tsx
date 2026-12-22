"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Bell, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountPill } from "./sidebar-nav";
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
        className="relative hidden sm:inline-flex lg:hidden"
        aria-label={nav("messages")}
      >
        <Link href="/messages">
          <MessageSquare className="!size-[18px]" />
          <CountPill count={badges.unreadMessages} className="absolute -right-0.5 -top-0.5 ring-2 ring-background" />
        </Link>
      </Button>
      <Button
        asChild
        variant="ghost"
        size="icon-sm"
        className="relative lg:hidden"
        aria-label={nav("notifications")}
      >
        <Link href="/notifications">
          <Bell className="!size-[18px]" />
          <CountPill count={badges.unreadNotifications} className="absolute -right-0.5 -top-0.5 ring-2 ring-background" />
        </Link>
      </Button>
    </>
  );
}
