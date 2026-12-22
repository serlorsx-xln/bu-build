"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import {
  ConversationList,
  type ConversationListItem,
} from "./conversation-list";

export function MessagesShell({
  conversations,
  title,
  children,
}: {
  conversations: ConversationListItem[];
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tErr = useTranslations("errors.action");
  const isDetail = /^\/messages\/[^/]+/.test(pathname);
  const error = searchParams.get("error");

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/*
        Split pane: list (col 1) and chat (col 2) each scroll independently.
        minmax(0,1fr) prevents either column from expanding the panel height.
      */}
      <div className="grid h-full min-h-0 grid-cols-1 overflow-hidden lg:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Conversation list — own scrollport */}
        <aside
          className={cn(
            "flex min-h-0 flex-col overflow-hidden border-border bg-surface-sunken/40 lg:border-r",
            isDetail ? "hidden lg:flex" : "flex",
          )}
        >
          <div className="flex min-h-14 shrink-0 flex-col justify-center border-b border-border px-4 py-2">
            <h1 className="text-[0.9375rem] font-semibold tracking-tight">{title}</h1>
            {error === "conversationFailed" && (
              <p className="mt-2 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {tErr("conversationFailed")}
              </p>
            )}
          </div>
          <ConversationList conversations={conversations} />
        </aside>

        {/* Chat pane — header/composer fixed; only thread scrolls (ConversationView) */}
        <main
          className={cn(
            "flex min-h-0 flex-col overflow-hidden bg-background",
            isDetail ? "flex" : "hidden lg:flex",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export function SelectConversationPlaceholder() {
  const t = useTranslations("messages");

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center p-8 text-center">
      <p className="max-w-xs text-sm text-muted-foreground">{t("selectConversation")}</p>
    </div>
  );
}
