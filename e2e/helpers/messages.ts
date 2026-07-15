import { readFileSync } from "node:fs";
import { join } from "node:path";

export function getE2EConversationId(): string {
  const raw = readFileSync(
    join(process.cwd(), "e2e/.test-state.json"),
    "utf8",
  );
  const { conversationId } = JSON.parse(raw) as { conversationId: string };
  if (!conversationId) {
    throw new Error("Missing conversationId in e2e/.test-state.json");
  }
  return conversationId;
}
