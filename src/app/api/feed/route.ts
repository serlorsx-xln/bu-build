import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getFeed } from "@/features/projects/queries";
import { feedQuerySchema } from "@/features/projects/schema";
import { rateLimit } from "@/lib/ratelimit";
import { requestIp } from "@/lib/request-ip";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = await requestIp();
  const rl = await rateLimit(`feed:ip:${ip}`, 120, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const parsed = feedQuerySchema.safeParse({
    category: searchParams.get("category") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    tag: searchParams.get("tag") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    spaceId: searchParams.get("spaceId") ?? undefined,
    cursor: searchParams.get("cursor") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }

  const user = await getCurrentUser();
  const result = await getFeed({
    ...parsed.data,
    viewerId: user?.id,
  });
  return NextResponse.json(result);
}
