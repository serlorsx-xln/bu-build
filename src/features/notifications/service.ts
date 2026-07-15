import "server-only";
import { db } from "@/lib/db";
import type { NotificationType, Prisma } from "@prisma/client";

interface CreateNotificationArgs {
  recipientId: string;
  actorId?: string | null;
  type: NotificationType;
  title: string;
  body?: string;
  url?: string;
  data?: Prisma.InputJsonValue;
}

// Inserts a notification. The Postgres trigger (bu_notify_notification) emits a
// NOTIFY on 'bu_events', which the realtime bus turns into an SSE push.
export async function createNotification(
  args: CreateNotificationArgs,
): Promise<void> {
  if (args.actorId && args.actorId === args.recipientId) return; // don't notify self
  const data = args.data as { i18nKey?: string } | undefined;
  if (!data?.i18nKey) {
    throw new Error("createNotification requires data.i18nKey");
  }
  await db.notification.create({
    data: {
      recipientId: args.recipientId,
      actorId: args.actorId ?? null,
      type: args.type,
      title: args.title,
      body: args.body,
      url: args.url,
      data: args.data,
    },
  });
}
