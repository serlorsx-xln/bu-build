import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { getConversations } from "@/features/messaging/queries";
import { MessagesShell } from "@/features/messaging/components/messages-shell";

export default async function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await pageRequireVerifiedStudent();
  const [conversations, t] = await Promise.all([
    getConversations(user.id),
    getTranslations("messages"),
  ]);

  const listItems = conversations.map((c) => ({
    id: c.id,
    lastMessage: c.lastMessage,
    other: c.other,
    unread: c.unread,
  }));

  return (
    /*
      Panel height is locked to the viewport — never grows with message content.
      Mobile: fixed between topbar and bottom nav.
      Desktop: exact height below topbar; -mt/-mb bleed into main padding.
    */
    <div className="flex flex-col overflow-hidden max-lg:fixed max-lg:inset-x-0 max-lg:top-[var(--app-topbar-height)] max-lg:bottom-[var(--mobile-nav-height)] max-lg:z-20 max-lg:h-[var(--messages-panel-height)] max-lg:max-h-[var(--messages-panel-height)] lg:-mx-10 lg:-mt-8 lg:-mb-16 lg:h-[calc(100dvh-var(--app-topbar-height))] lg:max-h-[calc(100dvh-var(--app-topbar-height))] lg:shrink-0">
      <Suspense>
        <MessagesShell conversations={listItems} title={t("title")}>
          {children}
        </MessagesShell>
      </Suspense>
    </div>
  );
}
