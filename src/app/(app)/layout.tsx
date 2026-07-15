import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getUnreadNotificationCount, getUnreadMessageCount } from "@/features/notifications/queries";
import { getIncomingPendingRequestCount } from "@/features/collaboration/queries";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-mark";
import { SidebarNav } from "@/components/app-shell/sidebar-nav";
import { Topbar } from "@/components/app-shell/topbar";
import { MobileNav } from "@/components/app-shell/mobile-nav";
import { CommandPalette } from "@/components/command-palette";
import { RealtimeListener } from "@/components/realtime-listener";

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
  const pendingRequests = user ? await getIncomingPendingRequestCount(user.id) : 0;

  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t("common.skipToContent")}
      </a>
      <CommandPalette />
      {user && <RealtimeListener />}
      <div className="mx-auto flex min-h-dvh w-full max-w-[1400px]">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border px-3 py-4 lg:flex">
          <BrandLogo className="mb-5 px-2" />

          {user ? (
            <Button asChild variant="outline" className="mb-4 justify-start gap-2">
              <Link href="/new">
                <Plus className="size-4" /> {t("nav.newProject")}
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline" className="mb-4">
              <Link href="/">{t("common.signIn")}</Link>
            </Button>
          )}

          <SidebarNav
            unread={unread}
            unreadMessages={unreadMessages}
            pendingRequests={pendingRequests}
            signedIn={!!user}
          />

          <div className="mt-auto px-2 pt-4">
            {user ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t("app.sidebarPromo")}{" "}
                <Link
                  href="/new"
                  className="font-medium text-foreground transition-colors hover:text-primary"
                >
                  {t("app.sidebarPromoAction")}
                </Link>
              </p>
            ) : (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t("app.guestPromo")}{" "}
                <Link
                  href="/"
                  className="font-medium text-foreground transition-colors hover:text-primary"
                >
                  {t("common.signIn")}
                </Link>
              </p>
            )}
          </div>
        </aside>

        <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
          <Topbar user={user} unread={unread} unreadMessages={unreadMessages} />
          <main id="main-content" className="flex min-h-0 flex-1 flex-col px-4 pb-20 pt-6 lg:px-8 lg:pb-10">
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
