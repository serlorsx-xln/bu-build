import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { sha256 } from "@oslojs/crypto/sha2";
import {
  encodeBase32LowerCaseNoPadding,
  encodeHexLowerCase,
} from "@oslojs/encoding";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

const SESSION_COOKIE = "bu_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const SESSION_REFRESH_MS = 1000 * 60 * 60 * 24 * 15; // refresh when < 15 days left

export type SessionUser = Prisma.UserGetPayload<{ include: { profile: true } }>;

export function generateSessionToken(): string {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return encodeBase32LowerCaseNoPadding(bytes);
}

function tokenToSessionId(token: string): string {
  return encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
}

export async function createSession(
  token: string,
  userId: string,
): Promise<void> {
  const sessionId = tokenToSessionId(token);
  await db.session.create({
    data: {
      id: sessionId,
      userId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });
}

async function validateSessionToken(
  token: string,
): Promise<{ user: SessionUser } | null> {
  const sessionId = tokenToSessionId(token);
  const session = await db.session.findUnique({
    where: { id: sessionId },
    include: { user: { include: { profile: true } } },
  });
  if (!session) return null;

  if (Date.now() >= session.expiresAt.getTime()) {
    await db.session.delete({ where: { id: sessionId } }).catch(() => {});
    return null;
  }

  // Sliding expiration
  if (Date.now() >= session.expiresAt.getTime() - SESSION_REFRESH_MS) {
    await db.session.update({
      where: { id: sessionId },
      data: { expiresAt: new Date(Date.now() + SESSION_TTL_MS) },
    });
  }

  return { user: session.user };
}

export async function invalidateSession(token: string): Promise<void> {
  const sessionId = tokenToSessionId(token);
  await db.session.delete({ where: { id: sessionId } }).catch(() => {});
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(Date.now() + SESSION_TTL_MS),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

// Cached per-request lookup of the current user.
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const result = await validateSessionToken(token);
  return result?.user ?? null;
});

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
