import { useEffect, useState } from "react";
import { Pressable, Text as RNText, View } from "react-native";
import Animated, { type AnimatedStyle, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import type { ViewStyle } from "react-native";

import { Text } from "@/components/ui/Text";
import type { Cell, Phase } from "@/lib/game/useGame";
import { useReduceMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type BoardProps = {
  grid: string[][];
  selected: Cell[];
  invalid: boolean;
  phase: Phase;
  shakeStyle: AnimatedStyle<ViewStyle>;
  onCellPress: (row: number, col: number) => void;
  onStart: () => void;
  onRules: () => void;
  onCountdownDone: () => void;
};

export function Board({ grid, selected, invalid, phase, shakeStyle, onCellPress, onStart, onRules, onCountdownDone }: BoardProps) {
  return (
    <View className="overflow-hidden rounded-control bg-foreground/5 p-stack">
      <View className="gap-[6px]">
        {grid.map((line, row) => (
          <View key={row} className="flex-row gap-[6px]">
            {line.map((letter, col) => {
              const isSelected = selected.some((c) => c.row === row && c.col === col);
              return (
                <Tile
                  key={col}
                  letter={letter}
                  selected={isSelected}
                  invalid={invalid && isSelected}
                  shakeStyle={shakeStyle}
                  onPress={() => onCellPress(row, col)}
                />
              );
            })}
          </View>
        ))}
      </View>
      <Flood visible={phase === "over"} />
      {phase === "idle" ? (
        <View className="absolute inset-0 items-center justify-center gap-item bg-scrim/70">
          <Pressable
            accessibilityRole="button"
            onPress={onStart}
            className="min-h-[56px] items-center justify-center rounded-card bg-primary px-group active:bg-primary/90"
          >
            <Text className="font-play-bold text-[22px] text-primary-foreground">Start Game</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onRules}
            className="min-h-[44px] items-center justify-center rounded-control bg-scrim-foreground/15 px-margin active:bg-scrim-foreground/25"
          >
            <Text className="text-[15px] text-scrim-foreground">How To Play</Text>
          </Pressable>
        </View>
      ) : null}
      {phase === "countdown" ? <CountdownOverlay onDone={onCountdownDone} /> : null}
    </View>
  );
}

type TileProps = {
  letter: string;
  selected: boolean;
  invalid: boolean;
  shakeStyle: AnimatedStyle<ViewStyle>;
  onPress: () => void;
};

function Tile({ letter, selected, invalid, shakeStyle, onPress }: TileProps) {
  const filled = letter !== "";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={filled ? `Letter ${letter}` : "Empty square"}
      accessibilityState={{ selected, disabled: !filled }}
      disabled={!filled}
      onPress={onPress}
      className="aspect-square flex-1"
    >
      <Animated.View style={[{ flex: 1 }, invalid ? shakeStyle : undefined]}>
        {/* Classes go on a plain View: an Animated.View takes only its style. */}
        <View
          className={cn(
            "flex-1 items-center justify-center rounded-control",
            !filled && "bg-foreground/5",
            filled && !selected && "bg-card shadow-sm",
            selected && !invalid && "bg-primary",
            invalid && "bg-destructive",
          )}
        >
          {/* The board uses the system's heavy face, not Play, so letters stand apart from the rest of the text. */}
          <RNText
            className={cn(
              "text-[28px] font-extrabold",
              invalid ? "text-destructive-foreground" : selected ? "text-primary-foreground" : "text-foreground",
            )}
            style={{ lineHeight: 34 }}
          >
            {letter}
          </RNText>
        </View>
      </Animated.View>
    </Pressable>
  );
}

/** Game over: the water rises over the whole board. */
function Flood({ visible }: { visible: boolean }) {
  const level = useSharedValue(0);
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    level.value = withTiming(visible ? 1 : 0, { duration: visible && !reduceMotion ? 2000 : 0 });
  }, [visible, reduceMotion, level]);
  const style = useAnimatedStyle(() => ({ height: `${level.value * 100}%` }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, right: 0, bottom: 0, overflow: "hidden" }, style]}>
      <View className="flex-1 bg-scrim/60" />
    </Animated.View>
  );
}

function CountdownOverlay({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(3);
  useEffect(() => {
    if (count === 0) {
      onDone();
      return;
    }
    const timer = setTimeout(() => setCount((c) => c - 1), 800);
    return () => clearTimeout(timer);
  }, [count, onDone]);
  if (count === 0) return null;
  return (
    <View className="absolute inset-0 items-center justify-center gap-stack bg-scrim/70" accessibilityLiveRegion="polite">
      <Text className="text-[15px] text-scrim-foreground">New game starts in</Text>
      <Text className="font-play-bold text-[72px] text-scrim-foreground" style={{ lineHeight: 86 }}>
        {count}
      </Text>
    </View>
  );
}
