import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/** How full the board is: green, then gold, then red as the water rises. */
export function FloodBar({ progress }: { progress: number }) {
  const level = Math.max(0, Math.min(100, Math.round(progress)));
  const fill = level < 50 ? "bg-success" : level < 80 ? "bg-primary" : "bg-destructive";
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Flood level"
      accessibilityValue={{ min: 0, max: 100, now: level }}
      className="gap-inline"
    >
      <View className="flex-row items-baseline justify-between">
        <Text className="text-[13px] text-muted-foreground">Flood level</Text>
        <Text className="font-play-bold text-[13px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {level}%
        </Text>
      </View>
      <View className="h-[10px] overflow-hidden rounded-full bg-foreground/10">
        <View className={cn("h-full rounded-full", fill)} style={{ width: `${level}%` }} />
      </View>
    </View>
  );
}
