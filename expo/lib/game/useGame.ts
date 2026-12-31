import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";

import { success, tick } from "@/lib/haptics";

import { calculateWordScore } from "./score";
import { getLetterSpawnInterval } from "./timing";
import { getRandomLetter, isValidWord } from "./words";

export type Cell = { row: number; col: number };
export type Phase = "idle" | "countdown" | "playing" | "over";

const SIZE = 6;
const INVALID_MS = 800;

function emptyGrid(): string[][] {
  return Array.from({ length: SIZE }, () => Array<string>(SIZE).fill(""));
}

export type Preset = {
  phase: Phase;
  grid: string[][];
  selected: Cell[];
  words: string[];
};

/**
 * One round of Word Flood. `paused` holds the flood while another screen (rules, leaderboard) is open.
 * `preset` shows a made-up, frozen moment of a round (store screenshots) until a new game starts.
 */
export function useGame(paused: boolean, preset: Preset | null = null) {
  const [grid, setGrid] = useState<string[][]>(emptyGrid);
  const [selected, setSelected] = useState<Cell[]>([]);
  const [invalid, setInvalid] = useState(false);
  const [validating, setValidating] = useState(false);
  const [score, setScore] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [staged, setStaged] = useState(false);
  const [backgrounded, setBackgrounded] = useState(
    AppState.currentState !== null && AppState.currentState !== "active",
  );
  const roundPaused = paused || backgrounded;
  const spawnMs = getLetterSpawnInterval(score);
  const lastAdd = useRef(Date.now());
  const invalidTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (invalidTimer.current) clearTimeout(invalidTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!preset) return;
    setGrid(preset.grid);
    setSelected(preset.selected);
    setWords(preset.words);
    setScore(
      preset.words.reduce((sum, word) => sum + calculateWordScore(word), 0),
    );
    setInvalid(false);
    setPhase(preset.phase);
    setStaged(true);
  }, [preset]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      setBackgrounded(state !== "active");
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!roundPaused) lastAdd.current = Date.now();
  }, [roundPaused]);

  // Letters start 1.25 s apart, get faster every 750 points, and pause during checks or other screens.
  useEffect(() => {
    if (phase !== "playing" || roundPaused || validating || staged) return;
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastAdd.current < spawnMs) return;
      lastAdd.current = now;
      const letter = getRandomLetter();
      const roll = Math.random();
      setGrid((current) => {
        const empty: Cell[] = [];
        current.forEach((line, row) =>
          line.forEach((cell, col) => cell === "" && empty.push({ row, col })),
        );
        const spot = empty[Math.floor(roll * empty.length)];
        if (!spot) return current;
        return current.map((line, row) =>
          row === spot.row
            ? line.map((c, col) => (col === spot.col ? letter : c))
            : line,
        );
      });
    }, 100);
    return () => clearInterval(interval);
  }, [phase, roundPaused, validating, staged, spawnMs]);

  const filled = useMemo(
    () => grid.reduce((n, line) => n + line.filter((c) => c !== "").length, 0),
    [grid],
  );
  const fullness = (filled / (SIZE * SIZE)) * 100;

  useEffect(() => {
    if (phase === "playing" && filled === SIZE * SIZE) setPhase("over");
  }, [filled, phase]);

  const currentWord = selected.map((c) => grid[c.row]?.[c.col] ?? "").join("");

  const clearInvalid = useCallback(() => {
    if (invalidTimer.current) clearTimeout(invalidTimer.current);
    invalidTimer.current = null;
    setInvalid(false);
  }, []);

  const toggleCell = useCallback(
    (row: number, col: number) => {
      if (phase !== "playing" || !grid[row]?.[col]) return;
      tick();
      if (invalid) {
        clearInvalid();
        setSelected([{ row, col }]);
        return;
      }
      setSelected((current) => {
        const index = current.findIndex((c) => c.row === row && c.col === col);
        return index !== -1
          ? current.slice(0, index)
          : [...current, { row, col }];
      });
    },
    [phase, grid, invalid, clearInvalid],
  );

  const clear = useCallback(() => {
    clearInvalid();
    setSelected([]);
  }, [clearInvalid]);

  const submit = useCallback(async () => {
    if (currentWord.length < 3 || validating || phase !== "playing" || invalid)
      return;
    const cells = selected;
    setValidating(true);
    const valid = await isValidWord(currentWord);
    if (valid) {
      success();
      setScore((s) => s + calculateWordScore(currentWord));
      setWords((w) => [...w, currentWord]);
      setGrid((current) =>
        current.map((line, row) =>
          line.map((c, col) =>
            cells.some((s) => s.row === row && s.col === col) ? "" : c,
          ),
        ),
      );
      setSelected([]);
    } else {
      setInvalid(true);
      invalidTimer.current = setTimeout(() => {
        setInvalid(false);
        setSelected([]);
      }, INVALID_MS);
    }
    setValidating(false);
  }, [currentWord, validating, phase, invalid, selected]);

  /** Start Game and New Game: scores reset now, the board resets when the countdown ends. */
  const start = useCallback(() => {
    clearInvalid();
    setStaged(false);
    setScore(0);
    setWords([]);
    setSelected([]);
    setPhase("countdown");
  }, [clearInvalid]);

  const countdownDone = useCallback(() => {
    setGrid(emptyGrid());
    setSelected([]);
    lastAdd.current = Date.now();
    setPhase("playing");
  }, []);

  return {
    staged,
    grid,
    selected,
    invalid,
    validating,
    score,
    words,
    phase,
    fullness,
    currentWord,
    toggleCell,
    clear,
    submit,
    start,
    countdownDone,
  };
}
