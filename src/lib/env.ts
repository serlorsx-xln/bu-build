const INSECURE_DEFAULT = "insecure-dev-secret";
const isProd = process.env.NODE_ENV === "production";
const isBuildPhase =
  process.env.NEXT_PHASE === "phase-production-build" ||
  process.env.npm_lifecycle_event === "build";

function assertProductionEnv(): void {
  if (!isProd || isBuildPhase) return;

  const secret = process.env.AUTH_SECRET;
  if (!secret || secret === INSECURE_DEFAULT) {
    throw new Error(
      "AUTH_SECRET must be set to a secure random value in production.",
    );
  }

  if ((process.env.DEV_LOG_OTP ?? "").toLowerCase() === "true") {
    throw new Error("DEV_LOG_OTP must not be enabled in production.");
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const localE2e =
    process.env.E2E_TEST_MODE === "true" &&
    (appUrl.includes("localhost") || appUrl.includes("127.0.0.1"));
  if (process.env.E2E_TEST_MODE === "true" && !localE2e) {
    throw new Error(
      "E2E_TEST_MODE is only allowed with localhost NEXT_PUBLIC_APP_URL.",
    );
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in production.");
  }
}

assertProductionEnv();

function parseEmailDomains(raw: string | undefined): string[] {
  const list = (raw ?? "bu.ac.th,bumail.net")
    .split(",")
    .map((d) => d.trim().toLowerCase().replace(/^@/, ""))
    .filter(Boolean);
  return [...new Set(list.length > 0 ? list : ["bu.ac.th", "bumail.net"])];
}

const allowedEmailDomains = parseEmailDomains(process.env.ALLOWED_EMAIL_DOMAIN);

// Server-only canonical URL. PUBLIC_SITE_URL wins so a deploy can pin the
// public domain even when the platform injects a stale NEXT_PUBLIC_APP_URL.
const appUrl = (
  process.env.PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "");

export const env = {
  appUrl,
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "BU Build",
  allowedEmailDomains,
  allowedEmailDomain: allowedEmailDomains[0],
  campusEmailHint: allowedEmailDomains.map((d) => `@${d}`).join(", "),
  authSecret: process.env.AUTH_SECRET ?? INSECURE_DEFAULT,
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "BU Build <login@bubuild.local>",
  devLogOtp: isProd
    ? false
    : (process.env.DEV_LOG_OTP ?? "true").toLowerCase() === "true" ||
      !process.env.RESEND_API_KEY,
  e2eTestMode:
    process.env.E2E_TEST_MODE === "true" &&
    (process.env.NEXT_PUBLIC_APP_URL ?? "").match(/localhost|127\.0\.0\.1/) !=
      null,
  upstash: {
    redisRestUrl: process.env.UPSTASH_REDIS_REST_URL ?? "",
    redisRestToken: process.env.UPSTASH_REDIS_REST_TOKEN ?? "",
  },
  storageDriver: (process.env.STORAGE_DRIVER ?? "disk") as "disk" | "r2",
  r2: {
    accountId: process.env.R2_ACCOUNT_ID ?? "",
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
    bucket: process.env.R2_BUCKET ?? "",
    publicUrl: process.env.R2_PUBLIC_URL ?? "",
  },
} as const;
