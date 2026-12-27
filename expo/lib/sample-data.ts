// Sample-data mode for store screenshots: a link with `lovable-sample-data=1` turns it on and
// `lovable-sample-data=0` turns it off. Held in memory only, so a restart turns it off.
// While on, screens show the made-up records below instead of database reads; nothing is written.
import { useGlobalSearchParams } from "expo-router";

import type { Cell, Phase } from "@/lib/game/useGame";

let enabled = false;

export function isSampleData(): boolean {
  return enabled;
}

/** Reads the link's switch and returns whether sample-data mode is on. */
export function useSampleData(): boolean {
  const flag = useGlobalSearchParams()["lovable-sample-data"];
  if (flag === "1") enabled = true;
  else if (flag === "0") enabled = false;
  return enabled;
}

type SampleScore = { id: number; score: number; username: string; createdAt: string };

function scores(rows: [string, number][]): SampleScore[] {
  return rows.map(([username, score], index) => ({ id: index + 1, score, username, createdAt: "2026-01-01T12:00:00.000Z" }));
}

export const SAMPLE_LEADERBOARD: Record<"daily" | "allTime" | "personal", SampleScore[]> = {
  daily: scores([
    ["TideRider", 1240],
    ["CoralQueen", 1115],
    ["SandyToes", 980],
    ["WaveChaser", 905],
    ["PalmBreeze", 830],
    ["ReefRunner", 745],
    ["SunnyShores", 690],
    ["DriftwoodDan", 610],
    ["LagoonLily", 525],
    ["SaltySpeller", 470],
  ]),
  allTime: scores([
    ["CoralQueen", 2870],
    ["TideRider", 2645],
    ["ReefRunner", 2410],
    ["WaveChaser", 2230],
    ["LagoonLily", 2075],
    ["SandyToes", 1960],
    ["PalmBreeze", 1815],
    ["SunnyShores", 1690],
    ["SaltySpeller", 1540],
    ["DriftwoodDan", 1425],
  ]),
  personal: scores([
    ["SandyToes", 1960],
    ["SandyToes", 1485],
    ["SandyToes", 1230],
    ["SandyToes", 980],
    ["SandyToes", 865],
  ]),
};

export type SampleRound = { phase: Phase; grid: string[][]; selected: Cell[]; words: string[] };

function rows(lines: string[]): string[][] {
  return lines.map((line) => line.split("").map((c) => (c === "." ? "" : c)));
}

/** Made-up moments of a round, opened with `scene=round`, `scene=rush` or `scene=over` on the game screen's link. */
export const SAMPLE_ROUNDS: Record<string, SampleRound> = {
  round: {
    phase: "playing",
    grid: rows(["T.RA..", "FLO.SE", ".NOD.I", "M..PU.", ".AK..G", "E..H.C"]),
    selected: [
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
    ],
    words: ["WAVE", "SHORE", "TIDE", "ISLAND", "BEACH", "CORAL"],
  },
  // A late, fast moment: the board is almost flooded and a long word is ready to submit.
  rush: {
    phase: "playing",
    grid: rows(["TREAVK", "MIOSUB", "G.WDRE", "LZHP.N", "JAKCYO", "E.THNC"]),
    selected: [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
      { row: 0, col: 3 },
      { row: 1, col: 3 },
      { row: 1, col: 4 },
      { row: 2, col: 4 },
      { row: 2, col: 5 },
    ],
    words: ["SUNSET", "LAGOON", "ISLAND", "HARBOR", "CORAL", "SHORE", "BEACH", "OCEAN", "WAVE", "TIDE", "PALM", "REEF", "SAND", "SURF"],
  },
  over: {
    phase: "over",
    grid: rows(["TKRAVM", "BLOQSE", "GNWDXI", "MZHPUR", "JAKCYG", "EFTHNC"]),
    selected: [],
    words: ["WAVE", "SHORE", "TIDE", "ISLAND", "BEACH", "CORAL", "SUNSET", "PALM", "LAGOON", "REEF"],
  },
};
