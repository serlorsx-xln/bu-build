"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { MessageSquare } from "lucide-react";
import { UserAvatar } from "@/components/user-avatar";
import { CountPill } from "@/components/app-shell/sidebar-nav";
import { EmptyState } from "@/components/empty-state";
import { TimeAgo } from "@/components/time-ago";
import { cn, truncate } from "@/lib/utils";

export interface ConversationListItem {
  id: string;
  lastMessage: { body: string; createdAt: Date | string } | null;
  other: { name: string; username: string; avatarUrl: string | null } | null;
  unread: number;
}

export function ConversationList({
  conversations,
}: {
  conversations: ConversationListItem[];
}) {
  const pathname = usePathname();
  const t = useTranslations("messages");

  if (conversations.length === 0) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto overscroll-contain p-6">
        <EmptyState
          icon={MessageSquare}
          title={t("empty")}
          description={t("emptyBody")}
          fill={false}
        />
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="flex flex-col gap-0.5 p-2">
        {conversations.map((c) => {
          const href = `/messages/${c.id}`;
          const active = pathname === href || pathname.startsWith(`${href}/`);
          // The open thread is marked read on load; don't show a stale badge.
          const unread = active ? 0 : c.unread;
          return (
            <Link
              key={c.id}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-accent/70",
                active && "bg-foreground/[0.06] hover:bg-foreground/[0.06]",
              )}
            >
              <UserAvatar
                name={c.other?.name ?? "?"}
                src={c.other?.avatarUrl}
                className="size-10"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      "truncate text-sm",
                      unread > 0 ? "font-semibold" : "font-medium",
                    )}
                  >
                    {c.other?.name ?? "-"}
                  </p>
                  {c.lastMessage && (
                    <TimeAgo
                      date={c.lastMessage.createdAt}
                      className="shrink-0 text-xs text-muted-foreground"
                    />
                  )}
                </div>
                <p
                  className={cn(
                    "truncate text-[0.8125rem]",
                    unread > 0 ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {c.lastMessage
                    ? truncate(c.lastMessage.body, 60)
                    : t("sayHi")}
                </p>
              </div>
              {unread > 0 && <CountPill count={unread} />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
