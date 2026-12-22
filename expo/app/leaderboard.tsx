import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { SunsetGround } from "@/components/SunsetGround";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { type ListLeaderboardOutput, listLeaderboard } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { isBackendAvailable } from "@/lib/lovable-api";
import { space } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Period = "daily" | "allTime";
type Entry = ListLeaderboardOutput["scores"][number];
type State = { status: "loading" } | { status: "error" } | { status: "ready"; scores: Entry[] };

const PERIODS: { label: string; value: Period }[] = [
  { label: "Daily", value: "daily" },
  { label: "All Time", value: "allTime" },
];

function startOfToday(): string {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  return day.toISOString();
}

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>("daily");
  const [state, setState] = useState<State>({ status: "loading" });
  const [refreshing, setRefreshing] = useState(false);
  const available = isBackendAvailable();

  const load = useCallback(async (which: Period) => {
    try {
      const { scores } = await listLeaderboard(which === "daily" ? { since: startOfToday() } : {});
      setState({ status: "ready", scores });
    } catch {
      setState({ status: "error" });
    }
  }, []);

  useEffect(() => {
    if (!available) return;
    setState({ status: "loading" });
    load(period);
  }, [period, load, available]);

  const refresh = async () => {
    setRefreshing(true);
    await load(period);
    setRefreshing(false);
  };

  const scores = state.status === "ready" ? state.scores : [];

  return (
    <View className="flex-1 bg-background">
      <SunsetGround />
      <FlatList
        data={scores}
        keyExtractor={(item) => String(item.id)}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        contentContainerStyle={{
          ...readable,
          padding: space.inset,
          paddingBottom: insets.bottom + space.margin,
        }}
        ListHeaderComponent={
          <View className="mb-item rounded-control bg-card/90 p-inline">
            <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} />
          </View>
        }
        renderItem={({ item, index }) => (
          <View
            className={cn(
              "min-h-[56px] flex-row items-center gap-item bg-card/90 px-inset",
              index === 0 && "rounded-t-card",
              index === scores.length - 1 && "rounded-b-card",
            )}
          >
            <View className={cn("h-[32px] w-[32px] items-center justify-center rounded-full", index < 3 ? "bg-primary" : "bg-foreground/10")}>
              <Text className={cn("font-play-bold text-[15px]", index < 3 ? "text-primary-foreground" : "text-foreground")}>
                {index + 1}
              </Text>
            </View>
            <Text className="flex-1 text-[17px]" numberOfLines={1}>
              {item.username}
            </Text>
            <Text className="font-play-bold text-[17px] text-success" style={{ fontVariant: ["tabular-nums"] }}>
              {item.score}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          !available ? (
            <Message title="The leaderboard isn't available in this preview." />
          ) : state.status === "loading" ? (
            <View className="gap-stack">
              {[0, 1, 2, 3, 4].map((row) => (
                <View key={row} className="h-[56px] rounded-control bg-card/60" />
              ))}
            </View>
          ) : state.status === "error" ? (
            <Message title="Couldn't load the leaderboard.">
              <Button onPress={() => { setState({ status: "loading" }); load(period); }}>Try Again</Button>
            </Message>
          ) : (
            <Message title={period === "daily" ? "No scores yet today. Finish a round to be the first." : "No scores yet."} />
          )
        }
      />
    </View>
  );
}

function Message({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <View className="items-center gap-item rounded-card bg-card/90 p-margin">
      <Text className="text-center text-[17px]">{title}</Text>
      {children}
    </View>
  );
}
