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

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-title">{t("requestsTitle")}</h1>

      <Tabs defaultValue="incoming">
        <TabsList className="w-full max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="incoming" className="gap-2">
            <Inbox className="size-4" /> {t("incoming")}
            {pending > 0 && <Badge variant="default">{pending}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="outgoing" className="gap-2">
            <Send className="size-4" /> {t("outgoing")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="incoming">
          {incoming.length === 0 ? (
            <EmptyState icon={Inbox} title={t("noIncoming")} />
          ) : (
            <div className="divide-y divide-border/60">
              {incoming.map((r) => {
                const profile = r.from.profile;
                const userHref = profile ? `/u/${profile.username}` : null;
                return (
                <div
                  key={r.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
                >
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
                      <UserAvatar
                        name="?"
                        className="size-10"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {profile && userHref ? (
                          <Link href={userHref} className="hover:text-primary">
                            <UserDisplayName
                              name={profile.name}
                              username={profile.username}
                            />
                          </Link>
                        ) : (
                          "—"
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {labels[r.type]} ·{" "}
                        <Link
                          href={`/projects/${r.project.slug}`}
                          className="hover:underline"
                        >
                          {r.project.title}
                        </Link>
                      </p>
                    </div>
                  </div>
                  <div className="sm:ml-auto">
                    {r.status === "PENDING" ? (
                      <RequestActions requestId={r.id} />
                    ) : (
                      <Badge
                        variant={
                          r.status === "ACCEPTED" ? "success" : "secondary"
                        }
                      >
                        {statusLabel(r.status)}
                      </Badge>
                    )}
                  </div>
                </div>
              );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="outgoing">
          {outgoing.length === 0 ? (
            <EmptyState icon={Send} title={t("noOutgoing")} />
          ) : (
            <div className="divide-y divide-border/60">
              {outgoing.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-3 py-4"
                >
                  <Link
                    href={`/projects/${r.project.slug}`}
                    className="min-w-0 flex-1 transition-colors hover:text-primary"
                  >
                    <p className="truncate text-sm font-medium">
                      {r.project.title}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      {labels[r.type]} · <TimeAgo date={r.createdAt} />
                    </p>
                  </Link>
                  {r.status === "PENDING" ? (
                    <WithdrawRequestButton requestId={r.id} />
                  ) : (
                    <Badge
                      variant={
                        r.status === "ACCEPTED"
                          ? "success"
                          : r.status === "DECLINED"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {statusLabel(r.status)}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
