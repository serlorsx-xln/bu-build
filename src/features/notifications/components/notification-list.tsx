"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  Flame,
  Handshake,
  MessageCircle,
  MessageSquare,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { TimeAgo } from "@/components/time-ago";
import { cn } from "@/lib/utils";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "../actions";
import { NotificationContent } from "./notification-content";
import { formatUserLabel } from "@/lib/user-label";
import type { NotificationI18nData } from "../notification-i18n-keys";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string | null;
  url: string | null;
  data: NotificationI18nData | null;
  readAt: string | Date | null;
  createdAt: string | Date;
  actor: {
    profile: { name: string; username: string; avatarUrl: string | null } | null;
  } | null;
}

const ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  COLLAB_REQUEST: Handshake,
  REQUEST_ACCEPTED: ThumbsUp,
  REQUEST_DECLINED: ThumbsDown,
  NEW_COMMENT: MessageCircle,
  COMMENT_REPLY: MessageCircle,
  NEW_MESSAGE: MessageSquare,
  PROJECT_TRENDING: Flame,
  PROJECT_MATCH: Sparkles,
  PROJECT_ENGAGEMENT: TrendingUp,
  SYSTEM: Bell,
};

export function NotificationList({
  notifications,
}: {
  notifications: NotificationItem[];
}) {
  const router = useRouter();
  const t = useTranslations("notifications");
  const [pending, start] = React.useTransition();
  const hasUnread = notifications.some((n) => !n.readAt);

  function markAll() {
    start(async () => {
      await markAllNotificationsReadAction();
      router.refresh();
    });
  }

  function open(n: NotificationItem) {
    if (!n.readAt) markNotificationReadAction(n.id);
    if (n.url) router.push(n.url);
  }

  if (notifications.length === 0) {
    return <EmptyState icon={Bell} title={t("empty")} />;
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={markAll}
          disabled={!hasUnread || pending}
        >
          <CheckCheck className="size-4" /> {t("markAllRead")}
        </Button>
      </div>
      <Card variant="ghost" className="divide-y divide-border/60">
        {notifications.map((n) => {
          const Icon = ICON[n.type] ?? Bell;
          const profile = n.actor?.profile;
          const avatarLabel = profile
            ? formatUserLabel(profile.name, profile.username)
            : undefined;

          return (
            <button
              key={n.id}
              onClick={() => open(n)}
              className={cn(
                "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/40",
                !n.readAt && "bg-primary/5",
              )}
            >
              {profile ? (
                <UserAvatar
                  name={profile.name}
                  src={profile.avatarUrl}
                  label={avatarLabel}
                  className="size-9"
                />
              ) : (
                <span className="flex size-9 shrink-0 items-center justify-center">
                  <Icon className="size-4 text-muted-foreground" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <Icon className="mr-1 inline size-3.5 text-muted-foreground" />
                  <NotificationContent data={n.data} actor={profile} />
                </p>
                {n.body && (
                  <p className="truncate text-xs text-muted-foreground">
                    {n.body}
                  </p>
                )}
                <TimeAgo
                  date={n.createdAt}
                  className="mt-0.5 block text-xs text-muted-foreground"
                />
              </div>
              {!n.readAt && (
                <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </Card>
    </div>
  );
}
