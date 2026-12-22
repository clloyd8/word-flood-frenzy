import { ApiError, submitScore } from "@/lib/api.gen";

export type SaveResult = "saved" | "rejected" | "failed";

/** Saves a finished round for the signed-in player. The backend decides whether the score is accepted. */
export async function saveScore(score: number): Promise<SaveResult> {
  try {
    await submitScore({ score });
    return "saved";
  } catch (error) {
    return error instanceof ApiError && error.status === 422 ? "rejected" : "failed";
  }
}

export const SAVE_MESSAGES: Record<SaveResult, string> = {
  saved: "Score saved to the leaderboard",
  rejected: "Score wasn't accepted. Wait a moment between rounds.",
  failed: "Couldn't save your score",
};
