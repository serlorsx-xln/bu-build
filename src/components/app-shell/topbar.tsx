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
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border glass px-4 pt-[env(safe-area-inset-top)] lg:px-6">
      <MobileMenu signedIn={!!user} />
      <BrandLogo className="text-base lg:hidden" showWordmark={false} />

      <div className="flex flex-1 justify-center lg:justify-start">
        <CommandTrigger />
      </div>

      <div className="flex items-center gap-1">
        {user ? (
          <>
            <Button asChild size="sm" className="hidden sm:inline-flex lg:hidden">
              <Link href="/new">
                <Plus className="size-4" /> {nav("newProject")}
              </Link>
            </Button>
            <TopbarBadgeLinks unread={unread} unreadMessages={unreadMessages} />
            <div className="hidden items-center gap-1 sm:flex">
              <LanguageSwitcher label={t("language")} />
              <ThemeToggle />
            </div>
            {user.profile && (
              <UserMenu
                name={user.profile.name}
                username={user.profile.username}
                email={user.email}
                avatarUrl={user.profile.avatarUrl}
                canModerate={canModerate(user)}
              />
            )}
          </>
        ) : (
          <>
            <div className="hidden items-center gap-1 sm:flex">
              <LanguageSwitcher label={t("language")} />
              <ThemeToggle />
            </div>
            <Button asChild size="sm">
              <Link href="/">{t("signIn")}</Link>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
