import "server-only";
import { EventEmitter } from "node:events";
import { Client } from "pg";
import { REALTIME_CHANNEL, type RealtimeEvent } from "./events";

// In-process pub/sub bridged from Postgres LISTEN/NOTIFY.
// A single LISTEN connection per Node process fans out to all SSE subscribers.

type Listener = (event: RealtimeEvent) => void;

interface BusGlobal {
  emitter: EventEmitter;
  client: Client | null;
  connecting: Promise<void> | null;
  reconnectTimer: ReturnType<typeof setTimeout> | null;
  backoffMs: number;
}

const g = globalThis as unknown as { __buBus?: BusGlobal };

function bus(): BusGlobal {
  if (!g.__buBus) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(10000);
    g.__buBus = {
      emitter,
      client: null,
      connecting: null,
      reconnectTimer: null,
      backoffMs: 1000,
    };
  }
  return g.__buBus;
}

function scheduleReconnect(b: BusGlobal) {
  if (b.reconnectTimer) return;
  const delay = b.backoffMs;
  b.backoffMs = Math.min(b.backoffMs * 2, 30_000);
  b.reconnectTimer = setTimeout(() => {
    b.reconnectTimer = null;
    ensureListening().catch(() => scheduleReconnect(b));
  }, delay);
}

async function teardown(b: BusGlobal, client?: Client | null) {
  const target = client ?? b.client;
  if (b.client === target) b.client = null;
  if (!target) return;
  try {
    await target.end();
  } catch {
    /* already closed */
  }
}

async function ensureListening(): Promise<void> {
  const b = bus();
  if (b.client) return;
  if (b.connecting) return b.connecting;

  b.connecting = (async () => {
    const url = process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL;
    if (!url) return;
    const client = new Client({ connectionString: url });
    client.on("error", () => {
      void teardown(b, client).finally(() => scheduleReconnect(b));
    });
    client.on("end", () => {
      if (b.client === client) b.client = null;
      scheduleReconnect(b);
    });
    client.on("notification", (msg) => {
      if (!msg.payload) return;
      try {
        const event = JSON.parse(msg.payload) as RealtimeEvent;
        b.emitter.emit("event", event);
      } catch {
        /* ignore malformed */
      }
    });
    try {
      await client.connect();
      await client.query(`LISTEN ${REALTIME_CHANNEL}`);
      b.client = client;
      b.backoffMs = 1000;
    } catch {
      await teardown(b, client);
      scheduleReconnect(b);
    }
  })();

  try {
    await b.connecting;
  } finally {
    b.connecting = null;
  }
}

export async function subscribe(listener: Listener): Promise<() => void> {
  await ensureListening().catch(() => {});
  const b = bus();
  b.emitter.on("event", listener);
  return () => b.emitter.off("event", listener);
}
