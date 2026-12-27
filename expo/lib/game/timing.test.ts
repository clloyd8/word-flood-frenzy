import { expect, test } from "bun:test";

import { getLetterSpawnInterval } from "./timing";

test("letter delay starts at 1250 ms and removes 100 ms at each 750-point milestone", () => {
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

test("letter delay never goes below 650 ms", () => {
  expect(getLetterSpawnInterval(4500)).toBe(650);
  expect(getLetterSpawnInterval(6000)).toBe(650);
});
