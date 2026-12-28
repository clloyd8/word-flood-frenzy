import { describe, expect, it } from "vitest";

import { contactSchema, isHoneypotFilled } from "@/lib/contact-schema";

const validInput = {
  name: "  Ada Lovelace  ",
  email: "ada@example.com",
  message: "  Hello WordFlood  ",
  website: "",
};

describe("contactSchema", () => {
  it("accepts and trims a valid submission", () => {
    const result = contactSchema.parse(validInput);
    expect(result.name).toBe("Ada Lovelace");
    expect(result.message).toBe("Hello WordFlood");
  });

  it("rejects an invalid email address", () => {
    expect(
      contactSchema.safeParse({ ...validInput, email: "not-an-email" }).success,
    ).toBe(false);
  });

  it("rejects fields beyond their length limits", () => {
    expect(
      contactSchema.safeParse({ ...validInput, name: "a".repeat(101) }).success,
    ).toBe(false);
    expect(
      contactSchema.safeParse({
        ...validInput,
        email: `${"a".repeat(247)}@test.com`,
      }).success,
    ).toBe(false);
    expect(
      contactSchema.safeParse({ ...validInput, message: "a".repeat(2001) })
        .success,
    ).toBe(false);
  });

  it("detects a filled honeypot without rejecting the form shape", () => {
    const result = contactSchema.parse({
      ...validInput,
      website: "spam.example",
    });
    expect(isHoneypotFilled(result.website)).toBe(true);
    expect(isHoneypotFilled(validInput.website)).toBe(false);
  });
});
