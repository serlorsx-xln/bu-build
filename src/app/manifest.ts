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
      { src: "/icon.png", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
