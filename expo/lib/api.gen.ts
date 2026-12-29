// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface CheckUsernameInput {
  username: string;
}
export interface CheckUsernameOutput {
  ok: boolean;
  reason: ("format" | "blocked" | "taken" | "__unknown__") | null;
}
export function checkUsername(input: CheckUsernameInput): Promise<CheckUsernameOutput> {
  return api.get<CheckUsernameOutput>(`/api/public/username-check` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"reason":{"anyOf":{"string":{"enum":["format","blocked","taken"]}}}}}) as CheckUsernameOutput);
}

export interface DeleteAccountOutput {
  deleted: true | "__unknown__";
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteAccountOutput);
}

export interface GetMyProfileOutput {
  username: string;
}
export function getMyProfile(): Promise<GetMyProfileOutput> {
  return api.get<GetMyProfileOutput>(`/api/public/account`);
}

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
