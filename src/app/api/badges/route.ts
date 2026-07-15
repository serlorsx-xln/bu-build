import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getIncomingPendingRequestCount } from "@/features/collaboration/queries";
import { getUnreadNotificationCount, getUnreadMessageCount } from "@/features/notifications/queries";
import { rateLimit } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = await rateLimit(`badges:${user.id}`, 120, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const [pendingRequests, unreadNotifications, unreadMessages] =
    await Promise.all([
      getIncomingPendingRequestCount(user.id),
      getUnreadNotificationCount(user.id),
      getUnreadMessageCount(user.id),
    ]);

  return NextResponse.json({
    pendingRequests,
    unreadNotifications,
    unreadMessages,
  });
}
