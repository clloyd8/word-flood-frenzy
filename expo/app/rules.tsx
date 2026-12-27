import { ScrollView, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";

const RULES = [
  "Tap letters to form words (minimum 3 letters)",
  "Tap a letter again to take it back",
  "Submit valid words to clear those letters from the board",
  "New letters will flood the board over time",
  "New letters start at one every 1.25 seconds, arrive 0.10 seconds faster after every 750 points, and never arrive faster than one every 0.65 seconds",
  "Game ends when the board fills up completely",
];

const SCORING: [string, string][] = [
  ["3 letters", "30 pts"],
  ["4 letters", "50 pts"],
  ["5 letters", "70 pts"],
  ["6 letters", "95 pts"],
  ["7 letters", "125 pts"],
  ["8 letters", "160 pts"],
  ["9 letters", "200 pts"],
  ["10+ letters", "240+ pts"],
];

const TIPS = [
  "Focus on clearing longer words for higher scores",
  "Keep an eye on empty spaces - they'll fill up quickly!",
];

export default function RulesScreen() {
  return (
    <ScrollView
      className="flex-1 bg-card"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: space.margin, gap: space.group }}
    >
      <Text className="text-[17px] leading-6">
        Word Flood is a word-finding game where you need to create words before the board fills up!
      </Text>
      <Section title="Rules">
        {RULES.map((line) => (
          <Bullet key={line}>{line}</Bullet>
        ))}
      </Section>
      <Section title="Scoring">
        <Text className="text-[17px] leading-6">Longer words are worth significantly more points!</Text>
        <View>
          {SCORING.map(([length, points], index) => (
            <View
              key={length}
              className={`min-h-[44px] flex-row items-center justify-between ${index > 0 ? "border-t-hairline border-border" : ""}`}
            >
              <Text className="text-[17px]">{length}</Text>
              <Text className="font-play-bold text-[17px]">{points}</Text>
            </View>
          ))}
        </View>
      </Section>
      <Section title="Tips">
        {TIPS.map((line) => (
          <Bullet key={line}>{line}</Bullet>
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-item">
      <Text className="font-play-bold text-[22px]">{title}</Text>
      {children}
    </View>
  );
}

function Bullet({ children }: { children: string }) {
  return (
    <View className="flex-row gap-stack">
      <Text className="text-[17px] leading-6 text-primary">{"\u2022"}</Text>
      <Text className="flex-1 text-[17px] leading-6">{children}</Text>
    </View>
  );
}
