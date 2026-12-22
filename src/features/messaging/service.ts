import "server-only";
import { db } from "@/lib/db";

/** Find the 1:1 conversation between two users, or create it. */
export async function findOrCreateDirectConversation(
  a: string,
  b: string,
): Promise<string> {
  const candidates = await db.conversation.findMany({
    where: {
      AND: [
        { participants: { some: { userId: a } } },
        { participants: { some: { userId: b } } },
      ],
    },
    select: { id: true, _count: { select: { participants: true } } },
    take: 5,
  });
  const direct = candidates.find((c) => c._count.participants === 2);
  if (direct) return direct.id;

  const convo = await db.conversation.create({
    data: { participants: { create: [{ userId: a }, { userId: b }] } },
    select: { id: true },
  });
  return convo.id;
}
