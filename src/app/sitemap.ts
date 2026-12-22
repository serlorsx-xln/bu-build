import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { CATEGORIES } from "@/lib/constants";

// Built from live data per request. The image build has no database, so a
// build-time sitemap would never list any post.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.appUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/discover",
    "/spaces",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: path === "" ? 1 : 0.7,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((c) => ({
    url: `${base}/discover?category=${c.slug}`,
    changeFrequency: "daily",
    priority: 0.5,
  }));

  let projectRoutes: MetadataRoute.Sitemap = [];
  let spaceRoutes: MetadataRoute.Sitemap = [];
  try {
    const [projects, spaces] = await Promise.all([
      db.project.findMany({
        where: {
          status: "PUBLISHED",
          OR: [{ spaceId: null }, { space: { isPrivate: false } }],
        },
        select: { slug: true, updatedAt: true },
        take: 1000,
        orderBy: { createdAt: "desc" },
      }),
      db.space.findMany({
        where: { isPrivate: false },
        select: { slug: true, updatedAt: true },
        take: 500,
      }),
    ]);
    projectRoutes = projects.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
    spaceRoutes = spaces.map((s) => ({
      url: `${base}/spaces/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly",
      priority: 0.5,
    }));
  } catch {
    // DB unavailable: static routes are still emitted.
  }

  return [...staticRoutes, ...categoryRoutes, ...projectRoutes, ...spaceRoutes];
}
