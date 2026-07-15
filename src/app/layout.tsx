import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { env } from "@/lib/env";
import { isRtl } from "@/i18n/config";
import { asStringArray } from "@/i18n/deep-merge";
import { Providers } from "@/components/providers";
import "./globals.css";

// LINE Seed Sans — self-hosted. Latin and Thai are separate families so the
// browser can fall through per-glyph in the font stack. CJK (zh/ja) uses the
// system stack since LINE Seed has no Chinese set.
const lineSeed = localFont({
  variable: "--font-line-seed",
  display: "swap",
  src: [
    { path: "./fonts/line-seed-latin-100.woff2", weight: "100", style: "normal" },
    { path: "./fonts/line-seed-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/line-seed-latin-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/line-seed-latin-800.woff2", weight: "800", style: "normal" },
  ],
});

const lineSeedThai = localFont({
  variable: "--font-line-seed-th",
  display: "swap",
  src: [
    { path: "./fonts/line-seed-th-100.woff2", weight: "100", style: "normal" },
    { path: "./fonts/line-seed-th-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/line-seed-th-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/line-seed-th-800.woff2", weight: "800", style: "normal" },
  ],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return {
    metadataBase: new URL(env.appUrl),
    title: {
      default: t("defaultTitle", { appName: env.appName }),
      template: `%s · ${env.appName}`,
    },
    description: t("defaultDescription"),
    keywords: asStringArray(t.raw("keywords")),
    openGraph: {
      title: t("defaultTitle", { appName: env.appName }),
      description: t("defaultDescription"),
      type: "website",
      url: env.appUrl,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a23" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={isRtl(locale) ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={`${lineSeed.variable} ${lineSeedThai.variable} ${geistMono.variable}`}
    >
      <body className="font-sans antialiased min-h-dvh">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
