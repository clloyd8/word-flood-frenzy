import { ScrollView, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";

// A plain summary of what the app keeps. The owner should review this wording before store submission.
const SECTIONS: { title: string; body: string }[] = [
  {
    title: "Playing without an account",
    body: "You can play Word Flood without signing in. Nothing about you is saved. Words you submit are sent to a public dictionary service to check that they are real words.",
  },
  {
    title: "If you create an account",
    body: "We keep your email address, your password in protected form, the username you choose, and the scores you save with the time of each. Your username and scores appear on the public leaderboard. Your email is never shown to other players.",
  },
  {
    title: "Deleting your data",
    body: "You can delete your account and all your saved scores at any time from the Account screen. This also removes them from the website.",
  },
];

export default function PrivacyScreen() {
  return (
    <ScrollView
      className="flex-1 bg-card"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: space.margin, gap: space.group }}
    >
      {SECTIONS.map((section) => (
        <View key={section.title} className="gap-stack">
          <Text className="font-play-bold text-[17px]">{section.title}</Text>
          <Text className="text-[17px] leading-6">{section.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
