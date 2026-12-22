import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { CommandTrigger } from "@/components/command-palette";
import { BrandLogo } from "@/components/brand-mark";
import { MobileMenu } from "./mobile-menu";
import { UserMenu } from "./user-menu";
import { TopbarBadgeLinks } from "./topbar-badge-links";
import type { SessionUser } from "@/lib/auth/session";
import { canModerate } from "@/lib/auth/guards";

export async function Topbar({
  user,
  unread,
  unreadMessages = 0,
}: {
  user: SessionUser | null;
  unread: number;
  unreadMessages?: number;
}) {
  const t = await getTranslations("common");
  const nav = await getTranslations("nav");

  return (
    <header className="glass sticky top-0 z-30 border-b border-border pt-[env(safe-area-inset-top)]">
      <div className="flex h-14 min-w-0 items-center gap-2 px-4 sm:px-6 lg:px-10">
        {!user && <MobileMenu signedIn={false} />}
        <BrandLogo className="shrink-0 lg:hidden" showWordmark />

        <div className="flex min-w-0 flex-1 justify-end sm:justify-center lg:justify-start">
          <CommandTrigger />
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <div className="mr-1 hidden items-center gap-0.5 sm:flex">
            <LanguageSwitcher label={t("language")} />
            <ThemeToggle />
          </div>
          {user ? (
            <>
              <TopbarBadgeLinks unread={unread} unreadMessages={unreadMessages} />
              <Button asChild size="sm" className="ml-1.5 hidden sm:inline-flex lg:hidden">
                <Link href="/new">
                  <Plus /> {nav("newProject")}
                </Link>
              </Button>
              {user.profile && (
                <div className="ml-1.5 lg:hidden">
                  <UserMenu
                    name={user.profile.name}
                    username={user.profile.username}
                    email={user.email}
                    avatarUrl={user.profile.avatarUrl}
                    canModerate={canModerate(user)}
                  />
                </div>
              )}
            </>
          ) : (
            <Button asChild size="sm" className="ml-1.5">
              <Link href="/">{t("signIn")}</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
