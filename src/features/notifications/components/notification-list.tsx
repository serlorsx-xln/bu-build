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

const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Midnight in Bangkok (UTC+7, no DST). The server renders in UTC and the
 * browser in local time, so a fixed campus timezone keeps the Today/Earlier
 * split identical on both sides and avoids a hydration mismatch.
 */
function startOfTodayInBangkok(): Date {
  const now = Date.now() + BANGKOK_OFFSET_MS;
  return new Date(now - (now % DAY_MS) - BANGKOK_OFFSET_MS);
}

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
    return (
      <EmptyState
        icon={Bell}
        title={t("empty")}
        description={t("emptyBody")}
      />
    );
  }

  const startOfToday = startOfTodayInBangkok();
  const groups = [
    {
      key: "today",
      label: t("today"),
      items: notifications.filter((n) => new Date(n.createdAt) >= startOfToday),
    },
    {
      key: "earlier",
      label: t("earlier"),
      items: notifications.filter((n) => new Date(n.createdAt) < startOfToday),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8">
      {groups.map((group, gi) => (
        <section key={group.key}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold text-muted-foreground">{group.label}</h2>
            {gi === 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAll}
                disabled={!hasUnread || pending}
                className="-mr-2"
              >
                <CheckCheck className="size-4" /> {t("markAllRead")}
              </Button>
            )}
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {group.items.map((n) => {
              const Icon = ICON[n.type] ?? Bell;
              const profile = n.actor?.profile;
              const avatarLabel = profile
                ? formatUserLabel(profile.name, profile.username)
                : undefined;
              const unread = !n.readAt;

              return (
                <li key={n.id}>
                  <button
                    onClick={() => open(n)}
                    className={cn(
                      "relative flex w-full items-start gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-accent/60",
                      unread && "bg-brand-soft/25 dark:bg-brand-soft/10",
                    )}
                  >
                    <span className="relative shrink-0">
                      {profile ? (
                        <UserAvatar
                          name={profile.name}
                          src={profile.avatarUrl}
                          label={avatarLabel}
                          className="size-9"
                        />
                      ) : (
                        <span className="flex size-9 items-center justify-center rounded-full bg-muted">
                          <Icon className="size-4 text-muted-foreground" />
                        </span>
                      )}
                      {profile && (
                        <span className="absolute -bottom-1 -right-1 flex size-[1.125rem] items-center justify-center rounded-full bg-card text-foreground ring-1 ring-border">
                          <Icon className="size-2.5" />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-sm leading-snug", unread ? "text-foreground" : "text-foreground/80")}>
                        <NotificationContent data={n.data} actor={profile} />
                      </span>
                      {n.body && (
                        <span className="mt-1 line-clamp-2 block text-[0.8125rem] leading-snug text-muted-foreground">
                          {n.body}
                        </span>
                      )}
                      <TimeAgo
                        date={n.createdAt}
                        className="mt-1 block text-xs text-muted-foreground"
                      />
                    </span>
                    {unread && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand">
                        <span className="sr-only">{t("unread")}</span>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
