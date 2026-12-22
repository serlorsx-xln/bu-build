"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useRealtimeBadges, type BadgeCounts } from "@/hooks/use-realtime-badges";
import { NAV_GROUPS, GUEST_HIDDEN_NAV } from "./nav-config";

export function navBadgeFor(href: string, badges: BadgeCounts): number {
  if (href === "/requests") return badges.pendingRequests;
  if (href === "/messages") return badges.unreadMessages;
  if (href === "/notifications") return badges.unreadNotifications;
  return 0;
}

export function CountPill({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-brand px-1 text-[0.6875rem] font-semibold tabular-nums leading-none text-brand-foreground",
        className,
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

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

  return (
    <nav className="flex flex-col gap-5">
      {NAV_GROUPS.map((group) => {
        const items = signedIn
          ? group.items
          : group.items.filter((item) => !GUEST_HIDDEN_NAV.includes(item.href));
        if (items.length === 0) return null;
        return (
          <div key={group.key}>
            <p className="mb-1 px-2.5 text-xs font-medium text-muted-foreground/80">
              {t(`groups.${group.key}`)}
            </p>
            <ul className="flex flex-col gap-px">
              {items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                const count = navBadgeFor(item.href, badges);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex h-9 items-center gap-3 rounded-lg px-2.5 text-sm transition-colors",
                        active
                          ? "bg-foreground/[0.06] font-semibold text-foreground"
                          : "text-foreground/70 hover:bg-foreground/[0.04] hover:text-foreground",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "size-[1.125rem] shrink-0",
                          active
                            ? "text-foreground"
                            : "text-foreground/60 group-hover:text-foreground",
                        )}
                        strokeWidth={active ? 2.2 : 1.8}
                      />
                      <span className="truncate">{t(item.key)}</span>
                      <CountPill count={count} className="ml-auto" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
