import "server-only";
import { db } from "@/lib/db";

/** Mark space posts REMOVED, then delete the space (projects stay hidden). */
export async function deleteSpaceAndArchiveProjects(spaceId: string) {
  await db.$transaction(async (tx) => {
    await tx.project.updateMany({
      where: { spaceId },
      data: { status: "REMOVED" },
    });
    await tx.space.delete({ where: { id: spaceId } });
  });
}
