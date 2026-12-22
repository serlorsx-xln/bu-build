import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getUnreadNotificationCount,
  getUnreadMessageCount,
} from "@/features/notifications/queries";
import { getIncomingPendingRequestCount } from "@/features/collaboration/queries";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-mark";
import { SidebarNav } from "@/components/app-shell/sidebar-nav";
import { Topbar } from "@/components/app-shell/topbar";
import { MobileNav } from "@/components/app-shell/mobile-nav";
import { SidebarAccount } from "@/components/app-shell/sidebar-account";
import { CommandPalette } from "@/components/command-palette";
import { RealtimeListener } from "@/components/realtime-listener";
import { canModerate } from "@/lib/auth/guards";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const t = await getTranslations();

  if (user && user.emailVerified && !user.profile) redirect("/onboarding");
  if (user && (user.status === "BANNED" || user.status === "SUSPENDED"))
    redirect("/suspended");

  const unread = user ? await getUnreadNotificationCount(user.id) : 0;
  const unreadMessages = user ? await getUnreadMessageCount(user.id) : 0;
  const pendingRequests = user
    ? await getIncomingPendingRequestCount(user.id)
    : 0;

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t("common.skipToContent")}
      </a>
      <CommandPalette />
      {user && <RealtimeListener />}
      <div className="flex min-h-dvh w-full">
        <div className="hidden w-[15.5rem] shrink-0 border-r border-border lg:block">
          <aside className="sticky top-0 flex h-dvh flex-col bg-background">
            <div className="flex h-14 items-center px-4">
              <BrandLogo />
            </div>

            <div className="px-3 pb-4 pt-2">
              {user ? (
                <Button
                  asChild
                  className="h-9 w-full justify-start gap-2 text-[0.875rem] font-medium"
                >
                  <Link href="/new">
                    <Plus className="size-4" strokeWidth={2.4} />{" "}
                    {t("nav.newProject")}
                  </Link>
                </Button>
              ) : (
                <Button asChild className="w-full">
                  <Link href="/">{t("common.signIn")}</Link>
                </Button>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
              <SidebarNav
                unread={unread}
                unreadMessages={unreadMessages}
                pendingRequests={pendingRequests}
                signedIn={!!user}
              />
            </div>

            <div className="border-t border-border p-3">
              {user?.profile ? (
                <SidebarAccount
                  name={user.profile.name}
                  username={user.profile.username}
                  email={user.email}
                  avatarUrl={user.profile.avatarUrl}
                  canModerate={canModerate(user)}
                />
              ) : (
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-[0.8125rem] font-medium">
                    {t("app.guestTitle")}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {t("app.guestBody")}
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>

        <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <Topbar user={user} unread={unread} unreadMessages={unreadMessages} />
          <main
            id="main-content"
            className="flex min-h-0 min-w-0 flex-1 flex-col px-4 pb-[calc(var(--mobile-nav-height)+2rem)] pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-8"
          >
            {children}
          </main>
        </div>
      </div>

      {user && (
        <MobileNav
          pendingRequests={pendingRequests}
          unreadNotifications={unread}
          unreadMessages={unreadMessages}
        />
      )}
    </div>
  );
}
