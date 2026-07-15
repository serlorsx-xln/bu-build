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

function MobileNavShell() {
  return (
    <nav
      aria-hidden
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border glass lg:hidden h-[var(--mobile-nav-height)]"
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
  const menuBadgeTotal =
    badges.unreadNotifications + badges.unreadMessages + badges.pendingRequests;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <MobileNavShell />;
  }

  const leftTabs = MOBILE_TAB_NAV.slice(0, 2);
  const rightTabs = MOBILE_TAB_NAV.slice(2);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border glass lg:hidden">
      <div className="flex items-center justify-around px-1 pb-[env(safe-area-inset-bottom)] pt-1">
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
          className="flex min-h-11 min-w-11 items-center justify-center rounded-md transition-opacity hover:opacity-90"
          aria-label={t("newProject")}
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
            <Plus className="size-4" />
          </span>
        </Link>

        {rightTabs.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            pathname={pathname}
            label={t(item.key)}
            badge={
              item.href === "/requests" && badges.pendingRequests > 0
                ? badges.pendingRequests
                : undefined
            }
          />
        ))}

        <MobileMenuSheet
          signedIn
          open={menuOpen}
          onOpenChange={setMenuOpen}
          badges={badges}
          trigger={
            <button
              type="button"
              className="relative flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
              aria-label={t("menu")}
            >
              <Menu className="size-5" />
              {menuBadgeTotal > 0 && (
                <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-caption font-medium leading-none text-primary-foreground">
                  {menuBadgeTotal > 9 ? "9+" : menuBadgeTotal}
                </span>
              )}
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
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex min-h-11 min-w-11 items-center justify-center rounded-md transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <item.icon className="size-5" strokeWidth={2} />
      {active && (
        <span
          className="absolute bottom-1.5 size-1 rounded-full bg-primary"
          aria-hidden
        />
      )}
      {badge !== undefined && badge > 0 && (
        <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-caption font-medium leading-none text-primary-foreground">
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </Link>
  );
}
