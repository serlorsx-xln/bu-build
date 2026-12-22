"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Menu, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRealtimeBadges } from "@/hooks/use-realtime-badges";
import { MOBILE_TAB_NAV, type NavItem } from "./nav-config";
import { MobileMenuSheet } from "./mobile-menu";
import { CountPill } from "./sidebar-nav";

function MobileNavShell() {
  return (
    <nav
      aria-hidden
      className="glass fixed inset-x-0 bottom-0 z-40 h-[var(--mobile-nav-height)] border-t border-border lg:hidden"
    />
  );
}

export function MobileNav({
  pendingRequests = 0,
  unreadNotifications = 0,
  unreadMessages = 0,
}: {
  pendingRequests?: number;
  unreadNotifications?: number;
  unreadMessages?: number;
}) {
  const [mounted, setMounted] = React.useState(false);
  const pathname = usePathname();
  const t = useTranslations("nav");
  const [menuOpen, setMenuOpen] = React.useState(false);
  const badges = useRealtimeBadges({
    pendingRequests,
    unreadNotifications,
    unreadMessages,
  });
  // Messages has its own tab; the menu carries the rest.
  const menuBadgeTotal = badges.unreadNotifications + badges.pendingRequests;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <MobileNavShell />;
  }

  const leftTabs = MOBILE_TAB_NAV.slice(0, 2);
  const rightTabs = MOBILE_TAB_NAV.slice(2);

  return (
    <nav className="glass fixed inset-x-0 bottom-0 z-40 border-t border-border lg:hidden">
      <div className="mx-auto grid h-[3.75rem] max-w-md grid-cols-5 items-stretch px-1 pb-[env(safe-area-inset-bottom)] box-content">
        {leftTabs.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            pathname={pathname}
            label={t(item.key)}
          />
        ))}

        <Link
          href="/new"
          className="flex flex-col items-center justify-center"
          aria-label={t("newProject")}
        >
          <span className="flex h-9 w-12 items-center justify-center rounded-[0.7rem] bg-primary text-primary-foreground transition-transform active:scale-95">
            <Plus className="size-5" strokeWidth={2.6} />
          </span>
        </Link>

        {rightTabs.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            pathname={pathname}
            label={t(item.key)}
            badge={item.href === "/messages" ? badges.unreadMessages : undefined}
          />
        ))}

        <MobileMenuSheet
          signedIn
          side="bottom"
          open={menuOpen}
          onOpenChange={setMenuOpen}
          badges={badges}
          trigger={
            <button
              type="button"
              className="relative flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="relative">
                <Menu className="size-[1.375rem]" strokeWidth={1.8} />
                <CountPill
                  count={menuBadgeTotal}
                  className="absolute -right-2 -top-1.5 ring-2 ring-background"
                />
              </span>
              <span className="text-[0.625rem] font-medium leading-none">{t("menu")}</span>
            </button>
          }
        />
      </div>
    </nav>
  );
}

function NavLink({
  item,
  pathname,
  label,
  badge,
}: {
  item: NavItem;
  pathname: string;
  label: string;
  badge?: number;
}) {
  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex flex-col items-center justify-center gap-1 transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span className="relative">
        <item.icon className="size-[1.375rem]" strokeWidth={active ? 2.2 : 1.8} />
        <CountPill
          count={badge ?? 0}
          className="absolute -right-2 -top-1.5 ring-2 ring-background"
        />
      </span>
      <span className={cn("text-[0.625rem] leading-none", active ? "font-semibold" : "font-medium")}>
        {label}
      </span>
    </Link>
  );
}
