/** Points for one word: longer words score more, always ending in 0 or 5. Same formula as the website. */
export function calculateWordScore(word: string): number {
  const len = word.length;
  return Math.round((len * (len + 2) * 2) / 5) * 5;
}
