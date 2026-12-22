import type { Prisma } from "@prisma/client";

/**
 * Profile fields that are safe to send to any visitor. Never add email
 * preferences or anything private here: results of queries using this
 * selection are serialized into client components and public HTML.
 */
export const publicProfileSelect = {
  id: true,
  userId: true,
  username: true,
  name: true,
  avatarUrl: true,
  bannerUrl: true,
  headline: true,
  bio: true,
  skills: true,
  interests: true,
  links: true,
  faculty: true,
  major: true,
  year: true,
  openToCollab: true,
  lookingFor: true,
  createdAt: true,
} satisfies Prisma.ProfileSelect;

/** A user as other people may see them: no email, no session data. */
export const publicUserSelect = {
  id: true,
  role: true,
  status: true,
  createdAt: true,
  profile: { select: publicProfileSelect },
} satisfies Prisma.UserSelect;
