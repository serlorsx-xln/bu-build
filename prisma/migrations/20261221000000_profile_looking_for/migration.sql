-- People directory: "looking for" note + index for open-to-collab listing.
ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "lookingFor" TEXT;
CREATE INDEX IF NOT EXISTS "Profile_openToCollab_updatedAt_idx" ON "Profile"("openToCollab", "updatedAt");
