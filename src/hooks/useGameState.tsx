import { useState, useEffect, useRef } from "react";
import { getRandomLetter, isValidWord } from "@/utils/wordUtils";
import { useToast } from "@/hooks/use-toast";
import { getLetterSpawnInterval } from "@/utils/gameTiming";

export const useGameState = (
  onWordFound: (word: string) => void,
  resetTrigger: number,
  score: number,
  isPaused: boolean = false,
) => {
  const [grid, setGrid] = useState<string[][]>(() =>
    Array(6)
      .fill(null)
      .map(() => Array(6).fill("")),
  );
  const [currentWord, setCurrentWord] = useState<string>("");
  const [selectedCells, setSelectedCells] = useState<
    { row: number; col: number }[]
  >([]);
  const lastAddTime = useRef(0);
  const [hasTriggeredGameOver, setHasTriggeredGameOver] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();

  const letterSpawnInterval = getLetterSpawnInterval(score);

  useEffect(() => {
    setGrid(
      Array(6)
        .fill(null)
        .map(() => Array(6).fill("")),
    );
    setCurrentWord("");
    setSelectedCells([]);
    lastAddTime.current = Date.now();
    setHasTriggeredGameOver(false);
    setIsValidating(false);
  }, [resetTrigger]);

  // Give the player a full letter interval after closing a dialog or returning.
  useEffect(() => {
    if (!isPaused) lastAddTime.current = Date.now();
  }, [isPaused]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      if (
        now - lastAddTime.current >= letterSpawnInterval &&
        !isValidating &&
        !isPaused
      ) {
        setGrid((currentGrid) => {
          const newGrid = currentGrid.map((row) => [...row]);
          const emptySpots: [number, number][] = [];

          for (let i = 0; i < 6; i++) {
            for (let j = 0; j < 6; j++) {
              if (!newGrid[i]?.[j]) {
                emptySpots.push([i, j]);
              }
            }
          }

          const spot =
            emptySpots[Math.floor(Math.random() * emptySpots.length)];
          const targetRow = spot ? newGrid[spot[0]] : undefined;
          if (spot && targetRow) {
            targetRow[spot[1]] = getRandomLetter();
            lastAddTime.current = now;
          }

          return newGrid;
        });
      }
    }, 100);

    return () => clearInterval(interval);
  }, [letterSpawnInterval, isValidating, isPaused]);

  const calculateBoardFullness = () => {
    let filledCells = 0;
    const totalCells = 36;

    grid.forEach((row) => {
      row.forEach((cell) => {
        if (cell !== "") {
          filledCells++;
        }
      });
    });

    return (filledCells / totalCells) * 100;
  };

  useEffect(() => {
    const isGridFull = grid.every((row) => row.every((cell) => cell !== ""));
    if (isGridFull && !hasTriggeredGameOver) {
      console.log("Game Over - Grid is full!");
      setHasTriggeredGameOver(true);
      const event = new CustomEvent("gameOver", {
        detail: { boardFullness: 100 },
      });
      window.dispatchEvent(event);
    } else if (!hasTriggeredGameOver) {
      const event = new CustomEvent("boardUpdate", {
        detail: { boardFullness: calculateBoardFullness() },
      });
      window.dispatchEvent(event);
    }
  }, [grid, hasTriggeredGameOver]);

  return {
    grid,
    setGrid,
    currentWord,
    setCurrentWord,
    selectedCells,
    setSelectedCells,
    hasTriggeredGameOver,
    isValidating,
    setIsValidating,
    toast,
  };
};
