-- Signal Amplifier: notification types, project featured/pinned, profile email prefs

ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'PROJECT_MATCH';
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'PROJECT_ENGAGEMENT';

ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "featuredAt" TIMESTAMP(3);
ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "pinnedUntil" TIMESTAMP(3);
ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "featuredSort" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS "Project_featuredAt_idx" ON "Project"("featuredAt");
CREATE INDEX IF NOT EXISTS "Project_pinnedUntil_idx" ON "Project"("pinnedUntil");

ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "emailOnCollab" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "emailOnInterest" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "emailDigest" BOOLEAN NOT NULL DEFAULT false;
