import { describe, expect, it } from "vitest";

import { signInIdentifierToEmail, usernameFormatError, usernameToEmail } from "@/lib/username";

describe("username rules", () => {
  it("accepts 3 to 20 letters, numbers and underscores", () => {
    expect(usernameFormatError("abc")).toBeNull();
    expect(usernameFormatError("Word_Shark_99")).toBeNull();
    expect(usernameFormatError("a".repeat(20))).toBeNull();
  });

  it("refuses names that are too short, too long or use other characters", () => {
    expect(usernameFormatError("ab")).not.toBeNull();
    expect(usernameFormatError("a".repeat(21))).not.toBeNull();
    expect(usernameFormatError("word shark")).not.toBeNull();
    expect(usernameFormatError("me@home.com")).not.toBeNull();
    expect(usernameFormatError("héllo")).not.toBeNull();
  });

  it("derives the same account address whatever the capitals", () => {
    expect(usernameToEmail("Honeybee")).toBe("honeybee@players.wordflood.app");
    expect(usernameToEmail(" HONEYBEE ")).toBe("honeybee@players.wordflood.app");
  });

  it("signs in older accounts with their email unchanged", () => {
    expect(signInIdentifierToEmail(" Me@Example.com ")).toBe("Me@Example.com");
    expect(signInIdentifierToEmail("Honeybee")).toBe("honeybee@players.wordflood.app");
  });
});
