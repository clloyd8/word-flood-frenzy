import { describe, expect, it } from "vitest";

import { getLetterSpawnInterval } from "./gameTiming";

describe("getLetterSpawnInterval", () => {
  it("starts at 1250 ms and removes 100 ms at each 750-point milestone", () => {
    const cases: [number, number][] = [
      [0, 1250],
      [749, 1250],
      [750, 1150],
      [1500, 1050],
    ];

    for (const [score, expected] of cases) {
      expect(getLetterSpawnInterval(score)).toBe(expected);
    }
  });

  it("never goes below 650 ms", () => {
    expect(getLetterSpawnInterval(4500)).toBe(650);
    expect(getLetterSpawnInterval(6000)).toBe(650);
  });
});
