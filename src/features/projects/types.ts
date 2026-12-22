import type { Prisma } from "@prisma/client";
import { publicUserSelect } from "@/lib/public-user";

export type ProjectCard = Prisma.ProjectGetPayload<{
  include: {
    category: true;
    tags: { include: { tag: true } };
    roles: true;
    author: { select: typeof publicUserSelect };
    _count: { select: { interests: true; comments: true; requests: true } };
  };
}>;

export type OwnerProjectCard = Prisma.ProjectGetPayload<{
  include: {
    category: true;
    _count: {
      select: {
        interests: true;
        comments: true;
        requests: { where: { status: "PENDING" } };
      };
    };
  };
}> & { lastActivityAt: Date };

export const ownerProjectInclude = {
  category: true,
  _count: {
    select: {
      interests: true,
      comments: true,
      requests: { where: { status: "PENDING" as const } },
    },
  },
} satisfies Prisma.ProjectInclude;

export const projectCardInclude = {
  category: true,
  tags: { include: { tag: true } },
  roles: true,
  author: { select: publicUserSelect },
  _count: { select: { interests: true, comments: true, requests: true } },
} satisfies Prisma.ProjectInclude;
