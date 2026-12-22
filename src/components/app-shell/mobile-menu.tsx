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
import { NAV_GROUPS, GUEST_HIDDEN_NAV } from "./nav-config";
import { CountPill, navBadgeFor } from "./sidebar-nav";
import { cn } from "@/lib/utils";
import type { BadgeCounts } from "@/hooks/use-realtime-badges";

function useCloseOnNavigate(setOpen: (open: boolean) => void) {
  const pathname = usePathname();
  React.useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);
}

function MobileMenuPanel({
  signedIn,
  badges,
  side,
}: {
  signedIn: boolean;
  badges?: BadgeCounts;
  side: "left" | "bottom";
}) {
  const pathname = usePathname();
  const nav = useTranslations("nav");
  const common = useTranslations("common");
  const sheet = side === "bottom";

  return (
    <SheetContent
      side={side}
      className={cn(
        "flex flex-col gap-0 p-0",
        // Opened from the bottom tab bar: a sheet that rises from the bar,
        // flush to the screen edges, the way native apps present "More".
        sheet &&
          "inset-x-0 bottom-0 max-h-[85dvh] rounded-b-none rounded-t-2xl border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)]",
      )}
    >
      {sheet ? (
        <SheetHeader className="items-center px-4 pb-1 pt-2.5">
          <span aria-hidden className="h-1 w-9 rounded-full bg-border-strong" />
          <SheetTitle className="sr-only">{nav("menu")}</SheetTitle>
        </SheetHeader>
      ) : (
        <SheetHeader className="px-4 pb-3 pt-4">
          <SheetTitle className="text-left">
            <BrandLogo withTagline />
          </SheetTitle>
        </SheetHeader>
      )}
      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-3">
        {NAV_GROUPS.map((group) => {
          const items = signedIn
            ? group.items
            : group.items.filter((item) => !GUEST_HIDDEN_NAV.includes(item.href));
          if (items.length === 0) return null;
          return (
            <div key={group.key}>
              <p className="mb-1 px-2.5 text-[0.6875rem] font-medium text-muted-foreground/80">
                {nav(`groups.${group.key}`)}
              </p>
              {items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                const badge = badges ? navBadgeFor(item.href, badges) : 0;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-3 rounded-md px-2.5 text-sm transition-colors",
                      active
                        ? "bg-accent font-medium text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <item.icon className="size-[18px]" strokeWidth={active ? 2.1 : 1.8} />
                    <span className="flex-1">{nav(item.key)}</span>
                    <CountPill count={badge} />
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
      <Separator />
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="flex items-center gap-0.5">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
        {signedIn ? (
          // The bottom bar already has a + button right under this sheet.
          sheet ? null : (
            <Button asChild size="sm">
              <Link href="/new">{nav("newProject")}</Link>
            </Button>
          )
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
  side = "left",
}: {
  signedIn: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
  badges?: BadgeCounts;
  side?: "left" | "bottom";
}) {
  useCloseOnNavigate(onOpenChange);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
      <MobileMenuPanel signedIn={signedIn} badges={badges} side={side} />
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
