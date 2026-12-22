"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Loader2, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { TimeAgo } from "@/components/time-ago";
import { cn } from "@/lib/utils";
import { sendMessageAction, markConversationReadAction } from "../actions";
import { useActionToast } from "@/hooks/use-action-toast";
import { ReportDialog } from "@/features/moderation/components/report-dialog";

interface Msg {
  id: string;
  body: string;
  senderId: string;
  createdAt: string | Date;
  optimistic?: boolean;
}

interface ConversationViewProps {
  conversationId: string;
  currentUserId: string;
  other: { name: string; username: string; avatarUrl: string | null } | null;
  otherUserId?: string | null;
  initialMessages: Msg[];
}

export function ConversationView({
  conversationId,
  currentUserId,
  other,
  otherUserId,
  initialMessages,
}: ConversationViewProps) {
  const router = useRouter();
  const t = useTranslations("messages");
  const common = useTranslations("common");
  const { handleResult } = useActionToast();
  const [messages, setMessages] = React.useState<Msg[]>(initialMessages);
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  React.useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  // Mark read on mount.
  React.useEffect(() => {
    markConversationReadAction(conversationId);
  }, [conversationId]);

  // Refresh when a realtime message event fires for this conversation.
  React.useEffect(() => {
    const onNew = () => router.refresh();
    window.addEventListener("bu:new-message", onNew);
    return () => window.removeEventListener("bu:new-message", onNew);
  }, [router]);

  // Sync server-provided messages (e.g. after router.refresh).
  React.useEffect(() => {
    setMessages((prev) => {
      const pending = prev.filter(
        (m) =>
          m.optimistic &&
          !initialMessages.some(
            (s) => s.senderId === m.senderId && s.body === m.body,
          ),
      );
      return [...initialMessages, ...pending];
    });
  }, [initialMessages]);

  async function send() {
    const body = draft.trim();
    if (!body || sending) return;
    const tempId = `temp-${Date.now()}`;
    setMessages((m) => [
      ...m,
      {
        id: tempId,
        body,
        senderId: currentUserId,
        createdAt: new Date(),
        optimistic: true,
      },
    ]);
    setDraft("");
    setSending(true);
    const res = await sendMessageAction(conversationId, body);
    setSending(false);
    if (!handleResult(res)) {
      setMessages((m) => m.filter((x) => x.id !== tempId));
      setDraft(body);
      return;
    }
    setMessages((m) =>
      m.map((x) =>
        x.id === tempId ? { ...x, id: res.data.id, optimistic: false } : x,
      ),
    );
    router.refresh();
  }

  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-background">
      {/* Header — shrink-0 so it never collapses when thread scrolls */}
      <div className="relative z-10 flex h-14 shrink-0 min-w-0 items-center gap-3 border-b border-border bg-background px-4">
        <Button
          asChild
          variant="ghost"
          size="icon-sm"
          className="shrink-0 lg:hidden"
        >
          <Link href="/messages" aria-label={common("back")}>
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        {other ? (
          <Link
            href={`/u/${other.username}`}
            className="flex min-w-0 items-center gap-3"
          >
            <UserAvatar
              name={other.name}
              src={other.avatarUrl}
              className="size-9 shrink-0"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                <UserDisplayName
                  name={other.name}
                  username={other.username}
                  className="truncate"
                />
              </p>
            </div>
          </Link>
        ) : (
          <span className="text-sm font-medium">{t("conversation")}</span>
        )}
        {otherUserId && (
          <div className="ml-auto shrink-0">
            <ReportDialog targetType="USER" targetId={otherUserId} />
          </div>
        )}
      </div>

      {/* Messages — only this row scrolls; never scrollIntoView (scrolls the page) */}
      <div
        ref={scrollRef}
        className="min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-4 lg:px-4"
      >
        <div className="mx-auto flex w-full max-w-none flex-col gap-2 lg:max-w-2xl">
          {messages.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {t("sayHi")}
            </p>
          )}
          {messages.map((m, i) => {
            const mine = m.senderId === currentUserId;
            // Time only at the end of a run from the same sender.
            const next = messages[i + 1];
            const showTime =
              !next ||
              next.senderId !== m.senderId ||
              new Date(next.createdAt).getTime() -
                new Date(m.createdAt).getTime() >
                10 * 60_000;
            return (
              <div
                key={m.id}
                className={cn(
                  "flex min-w-0",
                  mine ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "min-w-0 max-w-[min(85%,20rem)] overflow-hidden rounded-2xl px-3.5 py-2 text-sm leading-relaxed sm:max-w-[min(75%,28rem)]",
                    mine
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm border border-border bg-card text-foreground",
                    m.optimistic && "opacity-60",
                  )}
                >
                  <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] [text-wrap:wrap]">
                    {m.body}
                  </p>
                  {showTime && (
                    <TimeAgo
                      date={m.createdAt}
                      className={cn(
                        "mt-0.5 block text-caption",
                        mine
                          ? "text-primary-foreground/70"
                          : "text-muted-foreground",
                      )}
                    />
                  )}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer — stays pinned in row 3 */}
      <div className="min-h-0 shrink-0 bg-background px-3 pb-3 pt-1">
        <div className="mx-auto flex w-full max-w-none items-end gap-2 rounded-xl border border-border bg-card p-1.5 shadow-soft transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20 lg:max-w-2xl">
          <Textarea
            id="dm-body"
            aria-label={t("placeholder")}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={t("placeholder")}
            className="max-h-32 min-h-9 resize-none border-0 bg-transparent px-2 py-1.5 !shadow-none focus-visible:!ring-0"
            rows={1}
          />
          <Button
            size="icon"
            onClick={send}
            disabled={sending || !draft.trim()}
            aria-label={t("send")}
          >
            {sending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <SendHorizontal className="size-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
