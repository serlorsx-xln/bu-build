interface NotificationEvent {
  kind: "notification";
  recipientId: string;
  id: string;
  type: string;
  title: string;
  body?: string;
  url?: string;
  data?: Record<string, unknown>;
}

interface MessageEvent {
  kind: "message";
  messageId: string;
  conversationId: string;
  senderId: string;
  participants: string; // comma-separated user ids
}

export type RealtimeEvent = NotificationEvent | MessageEvent;

export const REALTIME_CHANNEL = "bu_events";
