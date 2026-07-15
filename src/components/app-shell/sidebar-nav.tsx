"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useRealtimeBadges } from "@/hooks/use-realtime-badges";
import { PRIMARY_NAV, GUEST_HIDDEN_NAV } from "./nav-config";

export function SidebarNav({
  unread,
  unreadMessages = 0,
  pendingRequests = 0,
  signedIn = true,
}: {
  unread?: number;
  unreadMessages?: number;
  pendingRequests?: number;
  signedIn?: boolean;
}) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const badges = useRealtimeBadges({
    pendingRequests,
    unreadNotifications: unread ?? 0,
    unreadMessages,
  });

  const items = signedIn
    ? PRIMARY_NAV
    : PRIMARY_NAV.filter((item) => !GUEST_HIDDEN_NAV.includes(item.href));

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-accent/50 font-medium text-foreground"
                : "font-normal text-muted-foreground hover:bg-accent/40 hover:text-foreground",
            )}
          >
            <item.icon
              className={cn(
                "size-[18px]",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            />
            <span>{t(item.key)}</span>
            {item.href === "/requests" && badges.pendingRequests ? (
              <span className="ml-auto flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-caption font-medium text-primary-foreground">
                {badges.pendingRequests > 9 ? "9+" : badges.pendingRequests}
              </span>
            ) : null}
            {item.href === "/notifications" && badges.unreadNotifications ? (
              <span className="ml-auto flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-caption font-medium text-primary-foreground">
                {badges.unreadNotifications > 9
                  ? "9+"
                  : badges.unreadNotifications}
              </span>
            ) : null}
            {item.href === "/messages" && badges.unreadMessages ? (
              <span className="ml-auto flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-caption font-medium text-primary-foreground">
                {badges.unreadMessages > 9 ? "9+" : badges.unreadMessages}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
