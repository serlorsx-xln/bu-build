import "server-only";
import { db } from "@/lib/db";

export async function getConversations(userId: string) {
  const convos = await db.conversation.findMany({
    where: { participants: { some: { userId } } },
    orderBy: { updatedAt: "desc" },
    include: {
      participants: { include: { user: { include: { profile: true } } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  // Attach unread count + the "other" participant for 1:1 chats.
  return Promise.all(
    convos.map(async (c) => {
      const me = c.participants.find((p) => p.userId === userId);
      const other = c.participants.find((p) => p.userId !== userId);
      const unread = await db.message.count({
        where: {
          conversationId: c.id,
          senderId: { not: userId },
          ...(me?.lastReadAt ? { createdAt: { gt: me.lastReadAt } } : {}),
        },
      });
      return {
        id: c.id,
        updatedAt: c.updatedAt,
        lastMessage: c.messages[0] ?? null,
        other: other?.user.profile ?? null,
        otherUserId: other?.userId ?? null,
        unread,
      };
    }),
  );
}

export async function getConversation(conversationId: string, userId: string) {
  const convo = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      participants: { include: { user: { include: { profile: true } } } },
    },
  });
  if (!convo) return null;
  if (!convo.participants.some((p) => p.userId === userId)) return null;

  const messages = await db.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: 200,
    include: { sender: { include: { profile: true } } },
  });

  const other = convo.participants.find((p) => p.userId !== userId);
  return {
    id: convo.id,
    other: other?.user.profile ?? null,
    otherUserId: other?.userId ?? null,
    messages,
  };
}
