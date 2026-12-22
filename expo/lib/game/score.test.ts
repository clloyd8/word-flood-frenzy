import { expect, test } from "bun:test";

import { calculateWordScore } from "./score";

test("word scores match the published scoring table", () => {
  const table: Record<number, number> = { 3: 30, 4: 50, 5: 70, 6: 95, 7: 125, 8: 160, 9: 200, 10: 240 };
  for (const [length, points] of Object.entries(table)) {
    expect(calculateWordScore("A".repeat(Number(length)))).toBe(points);
  }
});
