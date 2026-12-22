import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireUser } from "@/lib/auth/guards";
import { getConversation } from "@/features/messaging/queries";
import { markConversationReadAction } from "@/features/messaging/actions";
import { ConversationView } from "@/features/messaging/components/conversation-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("conversationTitle") };
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await pageRequireUser();
  const convo = await getConversation(id, user.id);
  if (!convo) notFound();

  await markConversationReadAction(id);

  return (
    <ConversationView
      conversationId={convo.id}
      currentUserId={user.id}
      other={
        convo.other
          ? {
              name: convo.other.name,
              username: convo.other.username,
              avatarUrl: convo.other.avatarUrl,
            }
          : null
      }
      otherUserId={convo.otherUserId}
      initialMessages={convo.messages.map((m) => ({
        id: m.id,
        body: m.body,
        senderId: m.senderId,
        createdAt: m.createdAt,
      }))}
    />
  );
}
