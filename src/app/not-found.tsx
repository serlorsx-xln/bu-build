import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("errors");
  const nav = await getTranslations("nav");
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="mt-3 text-title">{t("notFoundTitle")}</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">{t("notFoundBody")}</p>
      <div className="mt-6 flex gap-3">
        <Button asChild>
          <Link href="/feed">{t("goHome")}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/discover">{nav("discover")}</Link>
        </Button>
      </div>
    </div>
  );
}
