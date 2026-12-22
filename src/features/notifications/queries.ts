import "server-only";
import { db } from "@/lib/db";
import { publicUserSelect } from "@/lib/public-user";

export async function getUnreadNotificationCount(
  userId: string,
): Promise<number> {
  return db.notification.count({
    where: { recipientId: userId, readAt: null },
  });
}

export async function getNotifications(userId: string, take = 40) {
  return db.notification.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: "desc" },
    take,
    include: {
      actor: { select: publicUserSelect },
    },
  });
}

export async function getUnreadMessageCount(userId: string): Promise<number> {
  const rows = await db.$queryRaw<Array<{ count: number }>>`
    SELECT COUNT(*)::int AS count
    FROM "Message" m
    INNER JOIN "ConversationParticipant" p
      ON p."conversationId" = m."conversationId"
    WHERE p."userId" = ${userId}
      AND m."senderId" <> ${userId}
      AND (p."lastReadAt" IS NULL OR m."createdAt" > p."lastReadAt")
  `;
  return Number(rows[0]?.count ?? 0);
}
