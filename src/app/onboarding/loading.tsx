import { getTranslations } from "next-intl/server";
import { AuthFormLoading } from "@/components/page-loading";
import { BrandLogo } from "@/components/brand-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function OnboardingLoading() {
  const t = await getTranslations();
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="flex h-16 items-center justify-between px-5 sm:px-8">
        <BrandLogo href="/discover" />
        <div className="flex items-center gap-1">
          <LanguageSwitcher label={t("common.language")} />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 justify-center px-5 pb-16 pt-6 sm:pt-12">
        <div className="w-full max-w-[30rem]">
          <AuthFormLoading />
        </div>
      </main>
    </div>
  );
}
