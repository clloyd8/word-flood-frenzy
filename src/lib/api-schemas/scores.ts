import { z } from "zod/v4";

// The shape the phone app receives for one leaderboard line. Installed phone builds depend on it:
// add fields, never rename or remove them.
export const ScoreEntry = z.object({
  id: z.number().int(),
  score: z.number().int(),
  username: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});

export type ScoreRow = {
  id: number;
  score: number;
  created_at: string | null;
  profiles: { username: string | null } | null;
};

export const SCORE_COLUMNS = "id, score, created_at, profiles(username)" as const;

export function toScoreEntry(row: ScoreRow): z.input<typeof ScoreEntry> {
  return {
    id: row.id,
    score: row.score,
    username: row.profiles?.username?.trim() || "Anonymous",
    createdAt: new Date(row.created_at ?? 0).toISOString(),
  };
}
