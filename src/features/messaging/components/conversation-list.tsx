"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { MessageSquare } from "lucide-react";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { Badge } from "@/components/ui/badge";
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
        />
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="divide-y divide-border/60">
        {conversations.map((c) => {
          const href = `/messages/${c.id}`;
          const active =
            pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={c.id}
              href={href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/40",
                active && "bg-accent/50",
              )}
            >
              <UserAvatar
                name={c.other?.name ?? "?"}
                src={c.other?.avatarUrl}
                className="size-11"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-medium">
                    {c.other ? (
                      <UserDisplayName
                        name={c.other.name}
                        username={c.other.username}
                        className="truncate"
                      />
                    ) : (
                      "—"
                    )}
                  </p>
                  {c.lastMessage && (
                    <TimeAgo
                      date={c.lastMessage.createdAt}
                      className="shrink-0 text-xs text-muted-foreground"
                    />
                  )}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {c.lastMessage
                    ? truncate(c.lastMessage.body, 60)
                    : t("sayHi")}
                </p>
              </div>
              {c.unread > 0 && (
                <Badge variant="default">{c.unread}</Badge>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
