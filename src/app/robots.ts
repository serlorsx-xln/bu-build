import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/settings", "/messages", "/notifications", "/admin", "/new", "/me"],
    },
    sitemap: `${env.appUrl}/sitemap.xml`,
  };
}
