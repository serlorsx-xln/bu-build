import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { UniversityLogo } from "@/components/brand-mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export async function AuthColumnShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const t = await getTranslations();

  return (
    <div className="relative flex min-h-dvh flex-col p-6 sm:p-12">
      <div className="absolute right-6 top-6 flex items-center gap-1 sm:right-12 sm:top-12">
        <LanguageSwitcher label={t("common.language")} />
        <ThemeToggle />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center pt-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 inline-block">
            <UniversityLogo size="xl" priority />
          </Link>
          {children}
          {footer}
        </div>
      </div>
    </div>
  );
}
