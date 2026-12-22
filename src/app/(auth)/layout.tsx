import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppImage } from "@/components/app-image";
import { getCurrentUser } from "@/lib/auth/session";
import { getTrendingProjects } from "@/features/projects/queries";
import { AuthColumnShell } from "@/components/auth-column-shell";
import { BrandGlyph } from "@/components/brand-mark";
import { RoleLabel } from "@/components/role-label";

const CAMPUS = "/images/auth-campus.jpg";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  // Suspended accounts stay here: /suspended lives in this group, and the app
  // layout sends them back to it, so redirecting would loop.
  const restricted = user?.status === "BANNED" || user?.status === "SUSPENDED";
  if (user && !restricted) redirect(user.profile ? "/feed" : "/onboarding");
  const [t, live] = await Promise.all([getTranslations(), getTrendingProjects(6)]);
  const board = live.filter((p) => p.roles.some((r) => !r.filled)).slice(0, 3);

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(30rem,38rem)]">
      {/* Campus panel (desktop) */}
      <aside className="relative hidden p-3 lg:block">
        <div className="sticky top-3 h-[calc(100dvh-1.5rem)] overflow-hidden rounded-2xl bg-zinc-900">
          <AppImage
            src={CAMPUS}
            alt={t("auth.campusAlt")}
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 0px"
            className="object-cover object-[35%_50%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,oklch(0.16_0.01_85/0.55)_0%,oklch(0.16_0.01_85/0.05)_26%,oklch(0.15_0.01_85/0.55)_48%,oklch(0.13_0.01_85/0.94)_72%,oklch(0.12_0.01_85/0.97)_100%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white xl:p-12">
            <Link href="/discover" className="inline-flex w-fit items-center gap-2.5">
              <BrandGlyph className="bg-white text-zinc-900 [&>span:last-child]:ring-zinc-900/0" />
              <span className="leading-none">
                <span className="block text-[0.9375rem] font-semibold tracking-[-0.02em]">
                  BU Build
                </span>
                <span className="mt-1 block text-[0.6875rem] font-medium text-white/70">
                  {t("brand.universityName")}
                </span>
              </span>
            </Link>

            <div className="max-w-xl">
              <h1 className="text-balance text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.03em] xl:text-[3rem]">
                {t("auth.panelTitle")}
              </h1>
              <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-white/75">
                {t("auth.panelBody")}
              </p>

              {board.length > 0 && (
                <div className="mt-10 max-w-md border-t border-white/15 pt-5">
                  <p className="text-[0.8125rem] font-medium text-white/60">{t("auth.liveBoard")}</p>
                  <ul className="mt-3 space-y-3">
                    {board.map((p) => {
                      const open = p.roles.filter((r) => !r.filled).slice(0, 2);
                      return (
                        <li key={p.id}>
                          <p className="truncate text-[0.9375rem] font-medium">{p.title}</p>
                          <p className="mt-0.5 truncate text-[0.8125rem] text-white/60">
                            {t("project.lookingFor")}{" "}
                            {open.map((r, i) => (
                              <span key={r.id} className="font-medium text-white">
                                {i > 0 && ", "}
                                <RoleLabel role={r.role} />
                              </span>
                            ))}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Form column */}
      <main className="flex min-h-dvh flex-col">
        {/* Mobile campus band */}
        <div className="relative mx-3 mt-3 h-32 overflow-hidden rounded-2xl bg-zinc-900 sm:h-44 lg:hidden">
          <AppImage
            src={CAMPUS}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[40%_45%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
          <div className="absolute inset-x-5 bottom-4 flex items-center gap-2.5 text-white">
            <BrandGlyph className="bg-white text-zinc-900" />
            <span className="leading-none">
              <span className="block text-[0.9375rem] font-semibold tracking-[-0.02em]">BU Build</span>
              <span className="mt-1 block text-[0.6875rem] font-medium text-white/85">
                {t("brand.universityName")}
              </span>
            </span>
          </div>
        </div>

        <AuthColumnShell
          footer={
            <div className="mt-10 border-t border-border pt-6 text-sm">
              <Link
                href="/discover"
                className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
              >
                {t("auth.exploreBeforeLogin")} →
              </Link>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {t("auth.exploreHint")}
              </p>
              {board.length > 0 && (
                <div className="mt-8 lg:hidden">
                  <p className="text-[0.8125rem] font-medium text-muted-foreground">
                    {t("auth.liveBoard")}
                  </p>
                  <ul className="mt-2 divide-y divide-border">
                    {board.map((p) => {
                      const open = p.roles.filter((r) => !r.filled).slice(0, 2);
                      return (
                        <li key={p.id} className="py-2.5">
                          <p className="truncate text-sm font-medium">{p.title}</p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {t("project.lookingFor")}{" "}
                            {open.map((r, i) => (
                              <span key={r.id} className="font-medium text-foreground">
                                {i > 0 && ", "}
                                <RoleLabel role={r.role} />
                              </span>
                            ))}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          }
        >
          {children}
        </AuthColumnShell>
      </main>
    </div>
  );
}
