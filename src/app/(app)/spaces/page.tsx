import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getSpaces } from "@/features/spaces/queries";
import { EmptyState } from "@/components/empty-state";
import { CreateSpaceDialog } from "@/features/spaces/components/create-space-dialog";
import { Button } from "@/components/ui/button";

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
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-title">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        {user ? (
          <CreateSpaceDialog />
        ) : (
          <Button asChild>
            <Link href="/">{t("create")}</Link>
          </Button>
        )}
      </div>

      {spaces.length === 0 ? (
        <EmptyState
          icon={Users}
          title={t("empty")}
          description={t("emptyBody")}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((s) => (
            <Link
              key={s.id}
              href={`/spaces/${s.slug}`}
              className="group flex flex-col rounded-md px-3 py-4 transition-colors hover:bg-accent/40"
            >
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md">
                {s.iconUrl ? (
                  <Image
                    src={s.iconUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="size-full object-cover"
                  />
                ) : (
                  <Users className="size-4 text-muted-foreground" />
                )}
              </div>
              <p className="mt-3 font-medium group-hover:text-primary">
                {s.name}
              </p>
              {s.description && (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {s.description}
                </p>
              )}
              <p className="mt-3 text-xs text-muted-foreground">
                {t("members", { count: s._count.memberships })}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
