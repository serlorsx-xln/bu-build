-- BU Build — post-`prisma db push` SQL.
-- Adds: trigram fuzzy search, a generated full-text search vector on Project,
-- GIN indexes, and LISTEN/NOTIFY triggers powering realtime (notifications + DMs).
-- Idempotent: safe to run multiple times.

-- ---------- Extensions ----------
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ---------- Project full-text search ----------
-- Uses 'simple' config for language-neutral FTS (works better for Thai than 'english').
ALTER TABLE "Project"
  ADD COLUMN IF NOT EXISTS "searchVector" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(body, '')), 'C')
  ) STORED;

CREATE INDEX IF NOT EXISTS "Project_searchVector_idx"
  ON "Project" USING GIN ("searchVector");

CREATE INDEX IF NOT EXISTS "Project_title_trgm_idx"
  ON "Project" USING GIN (title gin_trgm_ops);

-- ---------- Profile fuzzy search ----------
CREATE INDEX IF NOT EXISTS "Profile_name_trgm_idx"
  ON "Profile" USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Profile_username_trgm_idx"
  ON "Profile" USING GIN (username gin_trgm_ops);

-- ---------- Tag fuzzy search ----------
CREATE INDEX IF NOT EXISTS "Tag_name_trgm_idx"
  ON "Tag" USING GIN (name gin_trgm_ops);

-- ---------- Realtime: Notification NOTIFY trigger ----------
CREATE OR REPLACE FUNCTION bu_notify_notification() RETURNS trigger AS $$
BEGIN
  PERFORM pg_notify(
    'bu_events',
    json_build_object(
      'kind', 'notification',
      'recipientId', NEW."recipientId",
      'id', NEW.id,
      'type', NEW.type,
      'title', NEW.title,
      'body', NEW.body,
      'url', NEW.url,
      'data', NEW.data
    )::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS notification_notify ON "Notification";
CREATE TRIGGER notification_notify
  AFTER INSERT ON "Notification"
  FOR EACH ROW EXECUTE FUNCTION bu_notify_notification();

-- ---------- Realtime: Message NOTIFY trigger ----------
CREATE OR REPLACE FUNCTION bu_notify_message() RETURNS trigger AS $$
DECLARE
  participants text;
BEGIN
  SELECT string_agg("userId", ',')
    INTO participants
    FROM "ConversationParticipant"
   WHERE "conversationId" = NEW."conversationId";

  PERFORM pg_notify(
    'bu_events',
    json_build_object(
      'kind', 'message',
      'messageId', NEW.id,
      'conversationId', NEW."conversationId",
      'senderId', NEW."senderId",
      'participants', participants
    )::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS message_notify ON "Message";
CREATE TRIGGER message_notify
  AFTER INSERT ON "Message"
  FOR EACH ROW EXECUTE FUNCTION bu_notify_message();
