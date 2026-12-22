import type { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";
import { env } from "@/lib/env";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await getTranslations("brand");

  return {
    name: env.appName,
    short_name: env.appName,
    description: t("manifestDescription"),
    start_url: "/feed",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1a1a23",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
