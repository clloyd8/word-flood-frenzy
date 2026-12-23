import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { SunsetGround } from "@/components/SunsetGround";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { type ListLeaderboardOutput, listLeaderboard, listMyScores } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { isBackendAvailable } from "@/lib/lovable-api";
import { SAMPLE_LEADERBOARD, useSampleData } from "@/lib/sample-data";
import { useSession } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Period = "daily" | "allTime" | "personal";
type Entry = ListLeaderboardOutput["scores"][number];
type State = { status: "loading" } | { status: "error" } | { status: "ready"; scores: Entry[] };

const PERIODS: { label: string; value: Period }[] = [
  { label: "Daily", value: "daily" },
  { label: "All Time", value: "allTime" },
  { label: "Personal Best", value: "personal" },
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
  // Sample-data mode (store screenshots) shows made-up players in place of every read.
  const sample = useSampleData();
  const available = isBackendAvailable() || sample;

  const load = useCallback(async (which: Period) => {
    if (sample) {
      setState({ status: "ready", scores: SAMPLE_LEADERBOARD[which] });
      return;
    }
    try {
      const { scores } =
        which === "personal" ? await listMyScores() : await listLeaderboard(which === "daily" ? { since: startOfToday() } : {});
      setState({ status: "ready", scores });
    } catch {
      setState({ status: "error" });
    }
  }, [sample]);

  const router = useRouter();
  const { session, loading: sessionLoading } = useSession();
  // Personal Best belongs to an account, so it waits for sign-in.
  const needsSignIn = period === "personal" && !sessionLoading && !session && !sample;

  useEffect(() => {
    if (!available || (sessionLoading && !sample)) return;
    if (period === "personal" && !session && !sample) {
      setState({ status: "ready", scores: [] });
      return;
    }
    setState({ status: "loading" });
    load(period);
  }, [period, load, available, session, sessionLoading, sample]);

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
          ) : needsSignIn ? (
            <Message title="Sign in to see your best scores.">
              <Button onPress={() => router.push("/account")}>Sign In</Button>
            </Message>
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
            <Message
              title={
                period === "daily"
                  ? "No scores yet today. Finish a round to be the first."
                  : period === "personal"
                    ? "No saved scores yet. Finish a round to set your first."
                    : "No scores yet."
              }
            />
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
