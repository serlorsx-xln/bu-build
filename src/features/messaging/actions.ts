"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireVerifiedStudent } from "@/lib/auth/guards";
import { rateLimit } from "@/lib/ratelimit";
import { sanitizePlain } from "@/lib/sanitize";
import { createNotification } from "@/features/notifications/service";
import { actionError } from "@/i18n/server-messages";

// Find-or-create a 1:1 conversation between the current user and target.
export async function startConversationAction(
  targetUserId: string,
): Promise<ActionResult<{ conversationId: string }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    if (targetUserId === me.id) throw new Error(await actionError("cannotMessageSelf"));

    const target = await db.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, status: true },
    });
    if (!target || target.status !== "ACTIVE")
      throw new Error(await actionError("userUnavailable"));

    // Existing conversation with exactly these two participants.
    const existing = await db.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: me.id } } },
          { participants: { some: { userId: targetUserId } } },
        ],
      },
      include: { _count: { select: { participants: true } } },
    });
    if (existing && existing._count.participants === 2) {
      return { conversationId: existing.id };
    }

    const convo = await db.conversation.create({
      data: {
        participants: {
          create: [{ userId: me.id }, { userId: targetUserId }],
        },
      },
    });
    return { conversationId: convo.id };
  });
}

export async function sendMessageAction(
  conversationId: string,
  body: string,
): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();

    const rl = await rateLimit(`dm:${me.id}`, 60, 60);
    if (!rl.success) throw new Error(await actionError("rateLimitDm"));
    const clean = sanitizePlain(body).slice(0, 4000);
    if (!clean) throw new Error(await actionError("messageEmpty"));

    const participant = await db.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: me.id } },
    });
    if (!participant) throw new Error(await actionError("notInConversation"));

    const message = await db.message.create({
      data: { conversationId, senderId: me.id, body: clean },
    });
    await db.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    // Notify the other participants.
    const others = await db.conversationParticipant.findMany({
      where: { conversationId, userId: { not: me.id } },
      select: { userId: true },
    });
    await Promise.all(
      others.map((o) =>
        createNotification({
          recipientId: o.userId,
          actorId: me.id,
          type: "NEW_MESSAGE",
          title: "Message",
          body: clean.slice(0, 120),
          url: `/messages/${conversationId}`,
          data: { i18nKey: "sentMessage" },
        }),
      ),
    );

    revalidatePath(`/messages/${conversationId}`);
    return { id: message.id };
  });
}

export async function markConversationReadAction(
  conversationId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    await db.conversationParticipant.updateMany({
      where: { conversationId, userId: me.id },
      data: { lastReadAt: new Date() },
    });
    return undefined;
  });
}
