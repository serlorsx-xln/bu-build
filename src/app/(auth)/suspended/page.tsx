import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/features/auth/actions";

export default async function SuspendedPage() {
  const t = await getTranslations("auth");
  const common = await getTranslations("common");
  const errors = await getTranslations("errors");
  return (
    <div className="text-center">
      <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="size-6" />
      </div>
      <h1 className="text-title">{t("suspendedTitle")}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {t("suspendedBody")}
      </p>
      <form action={logoutAction} className="mt-6">
        <Button variant="outline" className="w-full">
          {common("signOut")}
        </Button>
      </form>
      <Link
        href="/"
        className="mt-3 inline-block text-sm text-muted-foreground hover:text-foreground"
      >
        {errors("goHome")}
      </Link>
    </div>
  );
}
