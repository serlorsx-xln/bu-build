import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Inbox, Send } from "lucide-react";
import { pageRequireUser } from "@/lib/auth/guards";
import {
  getIncomingRequests,
  getOutgoingRequests,
} from "@/features/collaboration/queries";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/user-avatar";
import { EmptyState } from "@/components/empty-state";
import { RequestActions } from "@/features/collaboration/components/request-actions";
import { WithdrawRequestButton } from "@/features/collaboration/components/withdraw-request-button";
import { TimeAgo } from "@/components/time-ago";
import { UserDisplayName } from "@/components/user-display-name";
import { formatUserLabel } from "@/lib/user-label";
import { PageFrame } from "@/components/page-frame";
import { PageHeader } from "@/components/page-header";
import { RoleLabel } from "@/components/role-label";
import { ProjectCover } from "@/features/projects/components/project-cover";
import { Button } from "@/components/ui/button";
import { CountPill } from "@/components/app-shell/sidebar-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("requestsTitle") };
}

export default async function RequestsPage() {
  const user = await pageRequireUser();
  const [incoming, outgoing] = await Promise.all([
    getIncomingRequests(user.id),
    getOutgoingRequests(user.id),
  ]);
  const pending = incoming.filter((r) => r.status === "PENDING").length;
  const t = await getTranslations("collab");
  const tNav = await getTranslations("nav");

  const labels: Record<string, string> = {
    INTERESTED: t("types.INTERESTED"),
    JOIN: t("types.JOIN"),
    OFFER_HELP: t("types.OFFER_HELP"),
    COLLABORATE: t("types.COLLABORATE"),
  };
  const statusLabel = (s: string) =>
    s === "ACCEPTED"
      ? t("accepted")
      : s === "DECLINED"
        ? t("declined")
        : s === "WITHDRAWN"
          ? t("withdrawn")
          : t("pending");

  const statusVariant = (s: string) =>
    s === "ACCEPTED" ? "success" : s === "DECLINED" ? "secondary" : "outline";

  return (
    <PageFrame width="medium">
      <PageHeader title={t("requestsTitle")} />

      <Tabs defaultValue="incoming" className="flex min-h-0 flex-1 flex-col">
        <TabsList className="shrink-0 overflow-x-auto">
          <TabsTrigger value="incoming" className="gap-2">
            {t("incoming")}
            {pending > 0 && <CountPill count={pending} />}
          </TabsTrigger>
          <TabsTrigger value="outgoing" className="gap-2">
            {t("outgoing")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="incoming" className="mt-5 flex min-h-0 flex-1 flex-col">
          {incoming.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title={t("noIncoming")}
              description={t("noIncomingBody")}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href="/my-projects">{tNav("myProjects")}</Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {incoming.map((r) => {
                const profile = r.from.profile;
                const userHref = profile ? `/u/${profile.username}` : null;
                return (
                  <li key={r.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {userHref && profile ? (
                        <Link href={userHref} className="shrink-0">
                          <UserAvatar
                            name={profile.name}
                            src={profile.avatarUrl}
                            label={formatUserLabel(profile.name, profile.username)}
                            className="size-10"
                          />
                        </Link>
                      ) : (
                        <UserAvatar name="?" className="size-10" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                          {profile && userHref ? (
                            <Link href={userHref} className="font-medium hover:underline">
                              <UserDisplayName name={profile.name} username={profile.username} />
                            </Link>
                          ) : (
                            <span className="font-medium">-</span>
                          )}
                          <TimeAgo date={r.createdAt} className="text-xs text-muted-foreground" />
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {labels[r.type]}
                          {r.roleWanted ? (
                            <>
                              {" · "}
                              <span className="font-medium text-brand-ink">
                                <RoleLabel role={r.roleWanted} />
                              </span>
                            </>
                          ) : null}
                          {" · "}
                          <Link href={`/projects/${r.project.slug}`} className="text-foreground hover:underline">
                            {r.project.title}
                          </Link>
                        </p>
                        {r.message && (
                          <p className="mt-2 rounded-lg bg-muted/60 px-3 py-2 text-sm leading-relaxed text-foreground/85">
                            {r.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="pl-[3.25rem] sm:pl-0">
                      {r.status === "PENDING" ? (
                        <RequestActions requestId={r.id} />
                      ) : (
                        <Badge variant={statusVariant(r.status)}>{statusLabel(r.status)}</Badge>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="outgoing" className="mt-5 flex min-h-0 flex-1 flex-col">
          {outgoing.length === 0 ? (
            <EmptyState
              icon={Send}
              title={t("noOutgoing")}
              description={t("noOutgoingBody")}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href="/discover">{t("browseProjects")}</Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {outgoing.map((r) => (
                <li key={r.id} className="relative flex items-center gap-3.5 p-4">
                  <ProjectCover
                    slug={r.project.slug}
                    title={r.project.title}
                    coverImageUrl={r.project.coverImageUrl}
                    categorySlug={r.project.category?.slug}
                    layout="thumb"
                    linked={false}
                    className="size-12 sm:size-12"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/projects/${r.project.slug}`}
                      className="line-clamp-2 text-sm font-semibold tracking-[-0.01em] after:absolute after:inset-0 hover:underline sm:line-clamp-1"
                    >
                      {r.project.title}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                      {labels[r.type]}
                      {r.roleWanted ? (
                        <>
                          {" · "}
                          <RoleLabel role={r.roleWanted} />
                        </>
                      ) : null}
                      {r.project.author.profile ? (
                        <span className="max-sm:hidden">
                          {" · "}
                          {r.project.author.profile.name}
                        </span>
                      ) : null}
                      {" · "}
                      <TimeAgo date={r.createdAt} />
                    </p>
                  </div>
                  <div className="relative z-10 flex shrink-0 items-center gap-2">
                    {/* On phones "Withdraw" already implies pending; save the width. */}
                    <Badge
                      variant={statusVariant(r.status)}
                      className={r.status === "PENDING" ? "max-sm:hidden" : undefined}
                    >
                      {statusLabel(r.status)}
                    </Badge>
                    {r.status === "PENDING" && <WithdrawRequestButton requestId={r.id} />}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </PageFrame>
  );
}
