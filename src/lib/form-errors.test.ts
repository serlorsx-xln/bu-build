import { describe, expect, it } from "vitest";
import { z } from "zod";
import { zodFieldErrors } from "./form-errors";

describe("zodFieldErrors", () => {
  it("maps dotted paths for nested fields", () => {
    const schema = z.object({
      name: z.string().min(2),
      links: z.object({ website: z.string().url() }),
    });
    const result = schema.safeParse({ name: "a", links: { website: "bad" } });
    if (result.success) throw new Error("expected failure");
    const errors = zodFieldErrors(result.error);
    expect(errors.name?.[0]).toBeTruthy();
    expect(errors["links.website"]?.[0]).toBeTruthy();
  });
});
