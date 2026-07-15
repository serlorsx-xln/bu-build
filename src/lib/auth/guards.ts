import "server-only";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { getCurrentUser, type SessionUser } from "./session";

export type AuthErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "STUDENTS_ONLY"
  | "UNVERIFIED"
  | "SUSPENDED"
  | "BANNED"
  | "NO_PROFILE";

export class AuthError extends Error {
  constructor(public code: AuthErrorCode) {
    super(code);
    this.name = "AuthError";
  }
}

const ROLE_RANK: Record<Role, number> = {
  GUEST: 0,
  STUDENT: 1,
  MODERATOR: 2,
  ADMIN: 3,
};

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("UNAUTHENTICATED");
  if (user.status === "BANNED") throw new AuthError("BANNED");
  if (user.status === "SUSPENDED") throw new AuthError("SUSPENDED");
  return user;
}

export async function requireVerifiedStudent(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.emailVerified) throw new AuthError("UNVERIFIED");
  if (ROLE_RANK[user.role] < ROLE_RANK.STUDENT) throw new AuthError("STUDENTS_ONLY");
  if (!user.profile) throw new AuthError("NO_PROFILE");
  return user;
}

async function requireRole(min: Role): Promise<SessionUser> {
  const user = await requireUser();
  if (ROLE_RANK[user.role] < ROLE_RANK[min]) throw new AuthError("FORBIDDEN");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  return requireRole("ADMIN");
}

export async function requireModerator(): Promise<SessionUser> {
  return requireRole("MODERATOR");
}

export async function pageRequireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.status === "BANNED" || user.status === "SUSPENDED")
    redirect("/suspended");
  if (!user.profile && user.emailVerified) redirect("/onboarding");
  return user;
}

export function canModerate(user: SessionUser | null): boolean {
  return !!user && ROLE_RANK[user.role] >= ROLE_RANK.MODERATOR;
}

export async function pageRequireVerifiedStudent(): Promise<SessionUser> {
  const user = await pageRequireUser();
  if (!user.emailVerified) redirect("/");
  if (ROLE_RANK[user.role] < ROLE_RANK.STUDENT) redirect("/feed");
  if (!user.profile) redirect("/onboarding");
  return user;
}

export async function pageRequireRole(min: Role): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.status === "BANNED" || user.status === "SUSPENDED")
    redirect("/suspended");
  if (ROLE_RANK[user.role] < ROLE_RANK[min]) redirect("/feed");
  return user;
}
