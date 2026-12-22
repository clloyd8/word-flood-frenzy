// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface ListLeaderboardInput {
  since?: string;
}
export interface ListLeaderboardOutput {
  scores: {
    id: number;
    score: number;
    username: string;
    createdAt: string;
  }[];
}
export function listLeaderboard(input: ListLeaderboardInput = {}): Promise<ListLeaderboardOutput> {
  return api.get<ListLeaderboardOutput>(`/api/public/leaderboard` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListMyScoresOutput {
  scores: {
    id: number;
    score: number;
    username: string;
    createdAt: string;
  }[];
}
export function listMyScores(): Promise<ListMyScoresOutput> {
  return api.get<ListMyScoresOutput>(`/api/public/scores`);
}

export interface SubmitScoreInput {
  score: number;
}
export interface SubmitScoreOutput {
  id: number;
  score: number;
}
export function submitScore(input: SubmitScoreInput): Promise<SubmitScoreOutput> {
  return api.post<SubmitScoreOutput>(`/api/public/scores`, input);
}
