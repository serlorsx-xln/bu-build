import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { env } from "@/lib/env";
import { UniversityLogo } from "@/components/brand-mark";

export async function AuthColumnShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const t = await getTranslations();

  return (
    <div className="flex flex-1 flex-col px-6 pb-6 sm:px-10">
      <div className="flex h-12 items-center justify-end gap-1 lg:h-16">
        <LanguageSwitcher label={t("common.language")} />
        <ThemeToggle />
      </div>

      <div className="flex flex-1 flex-col pb-8 pt-2 lg:justify-center lg:py-6">
        <div className="mx-auto w-full max-w-[22.5rem]">
          {children}
          {footer}
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[22.5rem] items-center justify-between gap-4 border-t border-border pt-5 lg:border-0 lg:pt-0">
        <UniversityLogo size="sm" className="!h-9" />
        <p className="text-right text-xs text-muted-foreground">
          © {new Date().getFullYear()} {env.appName}
        </p>
      </div>
    </div>
  );
}
