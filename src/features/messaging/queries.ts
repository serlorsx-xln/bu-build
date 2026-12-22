import "server-only";
import { db } from "@/lib/db";
import { publicUserSelect } from "@/lib/public-user";

export async function getConversations(userId: string) {
  const convos = await db.conversation.findMany({
    where: { participants: { some: { userId } } },
    orderBy: { updatedAt: "desc" },
    include: {
      participants: { include: { user: { select: publicUserSelect } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  const unreadRows = await db.$queryRaw<
    Array<{ conversationId: string; count: number }>
  >`
    SELECT m."conversationId", COUNT(*)::int AS count
    FROM "Message" m
    INNER JOIN "ConversationParticipant" p
      ON p."conversationId" = m."conversationId" AND p."userId" = ${userId}
    WHERE m."senderId" <> ${userId}
      AND (p."lastReadAt" IS NULL OR m."createdAt" > p."lastReadAt")
    GROUP BY m."conversationId"
  `;
  const unreadById = new Map(
    unreadRows.map((r) => [r.conversationId, Number(r.count)]),
  );

  return convos.map((c) => {
    const other = c.participants.find((p) => p.userId !== userId);
    return {
      id: c.id,
      updatedAt: c.updatedAt,
      lastMessage: c.messages[0] ?? null,
      other: other?.user.profile ?? null,
      otherUserId: other?.userId ?? null,
      unread: unreadById.get(c.id) ?? 0,
    };
  });
}

export async function getConversation(conversationId: string, userId: string) {
  const convo = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      participants: { include: { user: { select: publicUserSelect } } },
    },
  });
  if (!convo) return null;
  if (!convo.participants.some((p) => p.userId === userId)) return null;

  const messages = await db.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: 200,
    include: { sender: { select: publicUserSelect } },
  });

  const other = convo.participants.find((p) => p.userId !== userId);
  return {
    id: convo.id,
    other: other?.user.profile ?? null,
    otherUserId: other?.userId ?? null,
    messages,
  };
}
