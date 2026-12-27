const BASE_SPAWN_MS = 1250;
const SPAWN_STEP_MS = 100;
const MIN_SPAWN_MS = 650;
const SCORE_STEP = 750;

/** Delay between new letters. Every 750 points removes 100 ms, down to 650 ms. */
export function getLetterSpawnInterval(score: number): number {
  const steps = Math.floor(score / SCORE_STEP);
  return Math.max(MIN_SPAWN_MS, BASE_SPAWN_MS - steps * SPAWN_STEP_MS);
}
