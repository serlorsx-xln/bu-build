import { describe, expect, it } from "vitest";
import { collabRequestSchema } from "@/features/collaboration/schema";

const v = (key: string) => key;

describe("collabRequestSchema", () => {
  it("uses i18n validation for long messages", () => {
    const schema = collabRequestSchema(v);
    const result = schema.safeParse({
      projectId: "p1",
      type: "JOIN",
      message: "x".repeat(1001),
    });
    expect(result.success).toBe(false);
    if (result.success) throw new Error("expected failure");
    expect(result.error.issues[0]?.message).toBe("messageMax");
  });
});
