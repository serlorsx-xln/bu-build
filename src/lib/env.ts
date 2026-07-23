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

  const demoOtp = (process.env.DEMO_FIXED_OTP ?? "").trim();
  if (demoOtp && !/^\d{6}$/.test(demoOtp)) {
    throw new Error("DEMO_FIXED_OTP must be exactly 6 digits when set.");
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in production.");
  }
}

assertProductionEnv();

/** Temporary demo login bypass - remove DEMO_FIXED_OTP after the demo. */
const demoFixedOtp = (() => {
  const raw = (process.env.DEMO_FIXED_OTP ?? "").trim();
  return /^\d{6}$/.test(raw) ? raw : null;
})();

export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "BU Build",
  allowedEmailDomain: process.env.ALLOWED_EMAIL_DOMAIN ?? "bumail.net",
  authSecret: process.env.AUTH_SECRET ?? INSECURE_DEFAULT,
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "BU Build <login@bubuild.local>",
  demoFixedOtp,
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
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL ?? "admin@bumail.net",
} as const;
