"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BrandLogo } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { PRIMARY_NAV, GUEST_HIDDEN_NAV } from "./nav-config";
import { cn } from "@/lib/utils";
import type { BadgeCounts } from "@/hooks/use-realtime-badges";

function navBadge(href: string, badges: BadgeCounts): number | undefined {
  if (href === "/requests" && badges.pendingRequests > 0) {
    return badges.pendingRequests;
  }
  if (href === "/messages" && badges.unreadMessages > 0) {
    return badges.unreadMessages;
  }
  if (href === "/notifications" && badges.unreadNotifications > 0) {
    return badges.unreadNotifications;
  }
  return undefined;
}

function useCloseOnNavigate(setOpen: (open: boolean) => void) {
  const pathname = usePathname();
  React.useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);
}

function MobileMenuPanel({
  signedIn,
  badges,
}: {
  signedIn: boolean;
  badges?: BadgeCounts;
}) {
  const pathname = usePathname();
  const nav = useTranslations("nav");
  const common = useTranslations("common");

  const items = signedIn
    ? PRIMARY_NAV
    : PRIMARY_NAV.filter((item) => !GUEST_HIDDEN_NAV.includes(item.href));

  return (
    <SheetContent side="left" className="flex w-72 flex-col p-0">
      <SheetHeader>
        <SheetTitle className="text-left">
          <BrandLogo />
        </SheetTitle>
      </SheetHeader>
      <Separator />
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const badge = badges ? navBadge(item.href, badges) : undefined;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              <item.icon className="size-[18px]" />
              <span className="flex-1">{nav(item.key)}</span>
              {badge !== undefined && badge > 0 && (
                <span className="flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground">
                  {badge > 9 ? "9+" : badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <Separator />
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
        {signedIn ? (
          <Button asChild size="sm">
            <Link href="/new">{nav("newProject")}</Link>
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href="/">{common("signIn")}</Link>
          </Button>
        )}
      </div>
    </SheetContent>
  );
}

export function MobileMenuSheet({
  signedIn,
  open,
  onOpenChange,
  trigger,
  badges,
}: {
  signedIn: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
  badges?: BadgeCounts;
}) {
  useCloseOnNavigate(onOpenChange);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
      <MobileMenuPanel signedIn={signedIn} badges={badges} />
    </Sheet>
  );
}

export function MobileMenu({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = React.useState(false);
  const nav = useTranslations("nav");

  return (
    <MobileMenuSheet
      signedIn={signedIn}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          aria-label={nav("menu")}
        >
          <Menu className="size-5" />
        </Button>
      }
    />
  );
}
