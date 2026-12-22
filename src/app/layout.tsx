import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { env } from "@/lib/env";
import { isRtl } from "@/i18n/config";
import { asStringArray } from "@/i18n/deep-merge";
import { Providers } from "@/components/providers";
import "./globals.css";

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
    >
      <body className="font-sans antialiased min-h-dvh">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
