import { Image } from "expo-image";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, Share, Text as RNText, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import { AdBanner } from "@/components/AdBanner";
import { Board } from "@/components/game/Board";
import { FloodBar } from "@/components/game/FloodBar";
import { SunsetGround } from "@/components/SunsetGround";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { showInterstitial } from "@/lib/ads";
import { calculateWordScore } from "@/lib/game/score";
import { useGame } from "@/lib/game/useGame";
import { readable } from "@/lib/layout";
import { setPendingScore, takePendingScore } from "@/lib/pending-score";
import { SAMPLE_ROUNDS, useSampleData } from "@/lib/sample-data";
import { SAVE_MESSAGES, saveScore } from "@/lib/save-score";
import { useSession } from "@/lib/supabase-auth";
import { useReduceMotion } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const logo = require("../assets/logo.png");

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const focused = useIsFocused();
  // Store screenshots: a sample-data link can open a made-up moment of a round.
  const sample = useSampleData();
  const { scene } = useLocalSearchParams<{ scene?: string }>();
  const game = useGame(!focused, (sample && scene && SAMPLE_ROUNDS[scene]) || null);
  const reduceMotion = useReduceMotion();

  // Invalid word: the word box and its tiles shake together.
  const shake = useSharedValue(0);
  useEffect(() => {
    if (!game.invalid || reduceMotion) return;
    const step = (x: number) => withTiming(x, { duration: 60 });
    shake.value = withSequence(step(-6), step(6), step(-5), step(5), step(-3), step(0));
  }, [game.invalid, reduceMotion, shake]);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const over = game.phase === "over";
  const toast = useToast();
  const { session } = useSession();
  const signedIn = Boolean(session);

  // When a round ends: a signed-in player's score is saved at once; a guest's waits for sign-in.
  const handledRound = useRef(false);
  useEffect(() => {
    if (!over) {
      handledRound.current = false;
      return;
    }
    // A made-up round is never saved.
    if (handledRound.current || game.score <= 0 || game.staged) return;
    handledRound.current = true;
    if (signedIn) saveScore(game.score).then((result) => toast.show({ message: SAVE_MESSAGES[result] }));
    else setPendingScore(game.score);
  }, [over, game.score, game.staged, signedIn, toast]);

  // A guest who signs in or signs up gets their last round saved, as on the website.
  useEffect(() => {
    if (!signedIn) return;
    const pending = takePendingScore();
    if (pending !== null) saveScore(pending).then((result) => toast.show({ message: SAVE_MESSAGES[result] }));
  }, [signedIn, toast]);

  // The between-rounds ad point: only ever after a finished round, never during play.
  const newGame = async () => {
    setPendingScore(null);
    if (over) await showInterstitial();
    game.start();
  };

  const share = () => {
    const mark = game.score >= 200 ? "\u{1F30A}" : "\u{1F4A7}";
    const message = `Word Flood - Score: ${game.score} ${mark}\n\nWords found (${game.words.length}):\n${game.words.join(", ")}\n\nPlay now at https://wordflood.app`;
    Share.share({ message }).catch(() => {});
  };

  return (
    <View className="flex-1 bg-background">
      <SunsetGround />
      <ScrollView
        contentContainerStyle={{
          ...readable,
          paddingTop: insets.top + space.item,
          paddingBottom: insets.bottom + space.margin,
          paddingLeft: insets.left + space.inset,
          paddingRight: insets.right + space.inset,
          gap: space.item,
        }}
      >
        <View className="gap-item rounded-card bg-card/90 p-item">
          <View className="flex-row items-center justify-between px-inline">
            <Image source={logo} style={{ width: 44, height: 44, borderRadius: 10 }} accessibilityLabel="Word Flood" />
            <View className="flex-row gap-margin">
              <Stat label="Score" value={game.score} tone="text-success" />
              <Stat label="Words" value={game.words.length} tone="text-foreground" />
            </View>
          </View>
          <FloodBar progress={over ? 100 : game.fullness} />
          <Board
            grid={game.grid}
            selected={game.selected}
            invalid={game.invalid}
            phase={game.phase}
            shakeStyle={shakeStyle}
            onCellPress={game.toggleCell}
            onStart={game.start}
            onRules={() => router.push("/rules")}
            onCountdownDone={game.countdownDone}
          />
          {over ? (
            <View className="items-center gap-item py-stack">
              <Text className="font-play-bold text-[22px]">Game over</Text>
              <Text className="text-[15px] text-muted-foreground">
                The board flooded. You scored {game.score} with {game.words.length} {game.words.length === 1 ? "word" : "words"}.
              </Text>
              <View className="flex-row gap-item self-stretch">
                <Button className="min-h-[52px] flex-1" onPress={newGame}>
                  Play Again
                </Button>
                <Pressable
                  accessibilityRole="button"
                  onPress={share}
                  className="min-h-[52px] flex-1 items-center justify-center rounded-control bg-success active:bg-success/90"
                >
                  <Text className="font-play-bold text-success-foreground">Share Score</Text>
                </Pressable>
              </View>
              {!signedIn && game.score > 0 ? (
                <Button variant="tinted" className="min-h-[52px] self-stretch" onPress={() => router.push("/account")}>
                  Sign in to save score
                </Button>
              ) : null}
            </View>
          ) : (
            <View className="gap-item">
              <Animated.View style={shakeStyle}>
                <View
                  className={cn(
                    "min-h-[52px] items-center justify-center rounded-control px-inset",
                    game.invalid ? "bg-destructive/10" : "bg-foreground/5",
                  )}
                >
                {game.invalid ? (
                  <Text className="font-play-bold text-[22px] text-destructive">Invalid</Text>
                ) : game.currentWord ? (
                  <RNText className="text-[22px] font-extrabold tracking-widest text-foreground" style={{ lineHeight: 28 }}>
                    {game.currentWord}
                  </RNText>
                ) : (
                  <Text className="text-[15px] text-muted-foreground">Tap letters to form a word</Text>
                )}
                </View>
              </Animated.View>
              <View className="flex-row gap-item">
                <Button
                  variant="tinted"
                  className={cn("min-h-[52px] flex-1", game.currentWord.length === 0 && "opacity-50")}
                  disabled={game.currentWord.length === 0}
                  onPress={game.clear}
                >
                  Clear
                </Button>
                <Button
                  className={cn("min-h-[52px] flex-1", (game.currentWord.length < 3 || game.validating) && "opacity-50")}
                  disabled={game.currentWord.length < 3 || game.validating || game.invalid}
                  onPress={game.submit}
                >
                  {game.validating ? "Checking..." : "Submit Word"}
                </Button>
              </View>
            </View>
          )}
        </View>

        <AdBanner />

        <View className="flex-row justify-around rounded-card bg-card/90 px-stack py-stack">
          <Action icon="arrow.clockwise" label="New Game" onPress={newGame} />
          <Action icon="questionmark.circle" label="Rules" onPress={() => router.push("/rules")} />
          <Action icon="trophy" android="emoji_events" label="Leaderboard" onPress={() => router.push("/leaderboard")} />
          <Action icon="person.circle" label={signedIn ? "Account" : "Sign In"} onPress={() => router.push("/account")} />
        </View>

        {game.words.length > 0 ? (
          <View className="gap-item rounded-card bg-card/90 p-inset">
            <Text className="font-play-bold text-[17px]">Found words</Text>
            <View className="flex-row flex-wrap gap-stack">
              {game.words.map((word, index) => (
                <View key={`${word}-${index}`} className="flex-row items-baseline gap-inline rounded-control bg-success/10 px-item py-stack">
                  <Text className="font-play-bold text-[15px]">{word}</Text>
                  <Text className="text-[13px] text-success">+{calculateWordScore(word)}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <View className="items-center">
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
      <Text className={cn("font-play-bold text-[22px]", tone)} style={{ fontVariant: ["tabular-nums"], lineHeight: 28 }}>
        {value}
      </Text>
    </View>
  );
}

type ActionProps = {
  icon: Parameters<typeof symbolProps>[0];
  android?: NonNullable<Parameters<typeof symbolProps>[1]>["android"];
  label: string;
  onPress: () => void;
};

function Action({ icon, android, label, onPress }: ActionProps) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] min-w-[72px] flex-1 items-center justify-center gap-inline rounded-control px-stack active:bg-foreground/10"
    >
      <SymbolView {...symbolProps(icon, android ? { android } : {})} size={22} tintColor={colors.foreground} />
      <Text className="text-[13px] text-foreground">{label}</Text>
    </Pressable>
  );
}
