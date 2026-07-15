import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { AuthColumnShell } from "@/components/auth-column-shell";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (user) redirect(user.profile ? "/feed" : "/onboarding");
  const t = await getTranslations();

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <Image
          src="/images/auth-campus.webp"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-[55%_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/75 via-black/45 to-black/65" />
        <div className="relative z-10 flex h-full flex-col justify-end p-12 text-white">
          <div className="max-w-md">
            <h1 className="text-3xl font-semibold leading-tight tracking-tight">
              {t("auth.panelTitle")}
            </h1>
            <p className="mt-4 leading-relaxed text-white/80">
              {t("auth.panelBody", { domain: env.allowedEmailDomain })}
            </p>
          </div>
          <p className="mt-12 text-xs text-white/60">
            © {new Date().getFullYear()} {env.appName}
          </p>
        </div>
      </div>

      <AuthColumnShell
        footer={
          <p className="mt-8 text-center text-sm text-muted-foreground">
            <Link
              href="/discover"
              className="font-medium transition-colors hover:text-foreground"
            >
              {t("auth.exploreBeforeLogin")}
            </Link>
          </p>
        }
      >
        {children}
      </AuthColumnShell>
    </div>
  );
}
