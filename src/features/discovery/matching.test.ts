import { describe, expect, it } from "vitest";
import {
  scoreProfileForProject,
  buildProjectMatchContext,
  type ProfileMatchInput,
} from "./matching";

describe("scoreProfileForProject", () => {
  const project = buildProjectMatchContext({
    id: "p1",
    authorId: "author",
    category: { slug: "tech", name: "Tech" },
    tags: [{ tag: { slug: "ai", name: "AI" } }],
    roles: [{ role: "developer", filled: false }],
  });

  it("scores zero when not open to collab", () => {
    const profile: ProfileMatchInput = {
      userId: "u1",
      skills: ["developer"],
      interests: ["tech", "ai"],
      openToCollab: false,
    };
    expect(scoreProfileForProject(profile, project)).toBe(0);
  });

  it("scores higher with overlapping interests and skills", () => {
    const weak: ProfileMatchInput = {
      userId: "u1",
      skills: [],
      interests: [],
      openToCollab: true,
    };
    const strong: ProfileMatchInput = {
      userId: "u2",
      skills: ["developer"],
      interests: ["ai", "tech"],
      openToCollab: true,
    };
    expect(scoreProfileForProject(strong, project)).toBeGreaterThan(
      scoreProfileForProject(weak, project),
    );
  });

  it("matches category slug via interests", () => {
    const profile: ProfileMatchInput = {
      userId: "u1",
      skills: [],
      interests: ["tech"],
      openToCollab: true,
    };
    expect(scoreProfileForProject(profile, project)).toBeGreaterThanOrEqual(20);
  });
});
