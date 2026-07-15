import { getCurrentUser } from "@/lib/auth/session";
import { subscribe } from "@/lib/realtime/bus";
import type { RealtimeEvent } from "@/lib/realtime/events";
import { rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Server-Sent Events stream. Each connection is scoped to the signed-in user:
// only events addressed to them (notifications) or conversations they're in
// (messages) are forwarded.
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const rl = await rateLimit(`sse:${user.id}`, 10, 60);
  if (!rl.success) {
    return new Response("Too many connections", { status: 429 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (event: string, data: unknown) => {
        if (closed) return;
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };

      send("ready", { ok: true });

      const unsub = await subscribe((event: RealtimeEvent) => {
        if (event.kind === "notification") {
          if (event.recipientId === user.id) {
            send("notification", {
              id: event.id,
              type: event.type,
              title: event.title,
              body: event.body,
              url: event.url,
              data: event.data,
            });
          }
        } else if (event.kind === "message") {
          const participants = event.participants?.split(",") ?? [];
          if (
            participants.includes(user.id) &&
            event.senderId !== user.id
          ) {
            send("message", {
              conversationId: event.conversationId,
              messageId: event.messageId,
              senderId: event.senderId,
            });
          }
        }
      });

      // Heartbeat keeps proxies from closing the connection.
      const heartbeat = setInterval(() => {
        if (!closed) controller.enqueue(encoder.encode(": ping\n\n"));
      }, 25000);

      const cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        unsub();
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      };

      req.signal.addEventListener("abort", cleanup);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
