import "server-only";
import { sha256 } from "@oslojs/crypto/sha2";
import { encodeHexLowerCase } from "@oslojs/encoding";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

const OTP_TTL_MS = 1000 * 60 * 10; // 10 minutes
const MAX_ATTEMPTS = 5;

function hashCode(email: string, code: string): string {
  return encodeHexLowerCase(
    sha256(new TextEncoder().encode(`${env.authSecret}:${email}:${code}`)),
  );
}

const E2E_FIXED_CODE = "123456";

function generateCode(): string {
  if (env.e2eTestMode) return E2E_FIXED_CODE;
  // 6-digit numeric, cryptographically random
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(buf[0] % 1_000_000).padStart(6, "0");
}

export async function issueOtp(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const code = generateCode();
  // Invalidate previous unconsumed codes for this email.
  await db.otpCode.deleteMany({
    where: { email: normalized, consumedAt: null },
  });
  await db.otpCode.create({
    data: {
      email: normalized,
      codeHash: hashCode(normalized, code),
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
  });
  return code;
}

export type OtpVerifyResult =
  | { ok: true }
  | { ok: false; reason: "EXPIRED" | "INVALID" | "TOO_MANY" | "NOT_FOUND" };

export async function verifyOtp(
  email: string,
  code: string,
): Promise<OtpVerifyResult> {
  const normalized = email.trim().toLowerCase();
  const record = await db.otpCode.findFirst({
    where: { email: normalized, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!record) return { ok: false, reason: "NOT_FOUND" };
  if (record.expiresAt <= new Date()) return { ok: false, reason: "EXPIRED" };
  if (record.attempts >= MAX_ATTEMPTS) return { ok: false, reason: "TOO_MANY" };

  const matches = record.codeHash === hashCode(normalized, code);
  if (!matches) {
    await db.otpCode.updateMany({
      where: { id: record.id, consumedAt: null },
      data: { attempts: { increment: 1 } },
    });
    return { ok: false, reason: "INVALID" };
  }

  const consumed = await db.otpCode.updateMany({
    where: { id: record.id, consumedAt: null },
    data: { consumedAt: new Date() },
  });
  if (consumed.count === 0) return { ok: false, reason: "INVALID" };
  return { ok: true };
}
