import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import Link from "next/link";
import { AppImage } from "@/components/app-image";
import { getTranslations } from "next-intl/server";
import { ChevronRight, Lock, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getSpaces } from "@/features/spaces/queries";
import { EmptyState } from "@/components/empty-state";
import { CreateSpaceDialog } from "@/features/spaces/components/create-space-dialog";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { hueFor } from "@/components/user-avatar";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("spacesTitle") };
}

export default async function SpacesPage() {
  const user = await getCurrentUser();
  const [spaces, t] = await Promise.all([
    getSpaces(user?.id),
    getTranslations("spaces"),
  ]);

  return (
    <PageFrame width="medium">
      <PageHeader
        title={t("title")}
        actions={
          user ? (
            <CreateSpaceDialog />
          ) : (
            <Button asChild>
              <Link href="/">{t("create")}</Link>
            </Button>
          )
        }
      />

      {spaces.length === 0 ? (
        <EmptyState
          icon={Users}
          title={t("empty")}
          description={t("emptyBody")}
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {spaces.map((s) => (
            <li key={s.id}>
              <Link
                href={`/spaces/${s.slug}`}
                className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-foreground/[0.025] sm:px-5"
              >
                <div
                  className="cover-poster flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl"
                  style={
                    { "--poster-l": 0.46, "--poster-c": 0.11, "--poster-h": hueFor(s.name) } as React.CSSProperties
                  }
                >
                  {s.iconUrl ? (
                    <AppImage
                      src={s.iconUrl}
                      alt=""
                      width={48}
                      height={48}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-semibold">
                      {s.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-1.5 text-[0.9688rem] font-semibold tracking-[-0.01em]">
                    <span className="truncate">{s.name}</span>
                    {s.isPrivate && (
                      <Lock
                        className="size-3.5 shrink-0 text-muted-foreground"
                        aria-label={t("privateLabel")}
                      />
                    )}
                  </p>
                  {s.description && (
                    <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                      {s.description}
                    </p>
                  )}
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="size-3.5" />
                    {t("members", { count: s._count.memberships })}
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageFrame>
  );
}
