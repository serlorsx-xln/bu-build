import "server-only";
import { db } from "@/lib/db";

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
      actor: { include: { profile: true } },
    },
  });
}

export async function getUnreadMessageCount(userId: string): Promise<number> {
  const parts = await db.conversationParticipant.findMany({
    where: { userId },
    select: { conversationId: true, lastReadAt: true },
  });
  if (parts.length === 0) return 0;
  let total = 0;
  for (const p of parts) {
    total += await db.message.count({
      where: {
        conversationId: p.conversationId,
        senderId: { not: userId },
        ...(p.lastReadAt ? { createdAt: { gt: p.lastReadAt } } : {}),
      },
    });
  }
  return total;
}
