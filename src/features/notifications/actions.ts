"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireUser } from "@/lib/auth/guards";

export async function markNotificationReadAction(
  id: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireUser();
    await db.notification.updateMany({
      where: { id, recipientId: me.id, readAt: null },
      data: { readAt: new Date() },
    });
    revalidatePath("/notifications");
    return undefined;
  });
}

export async function markAllNotificationsReadAction(): Promise<
  ActionResult<undefined>
> {
  return runAction(async () => {
    const me = await requireUser();
    await db.notification.updateMany({
      where: { recipientId: me.id, readAt: null },
      data: { readAt: new Date() },
    });
    revalidatePath("/notifications");
    return undefined;
  });
}
