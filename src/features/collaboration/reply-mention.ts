/** Normalize a reply body to a single leading @username mention (TikTok-style 2-level thread). */
export function normalizeReplyMention(body: string, username: string): string {
  const trimmed = body.trim();
  if (!username) return trimmed;

  const escaped = username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefixRe = new RegExp(`^@${escaped}\\b\\s*`);
  const trailingMentionRe = new RegExp(`\\s*@${escaped}\\b$`);
  const leadingDupRe = new RegExp(`^@${escaped}\\b\\s*`);

  let message = trimmed.replace(prefixRe, "");
  message = message.replace(trailingMentionRe, "");
  message = message.replace(leadingDupRe, "");
  message = message.trim();

  if (!message) return `@${username}`;
  return `@${username} ${message}`;
}
