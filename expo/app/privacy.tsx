import * as WebBrowser from "expo-web-browser";
import { Pressable, ScrollView, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";

const PRIVACY_POLICY_URL = "https://wordflood.app/privacy";

// A plain summary of what the app keeps. The owner should review this wording before store submission.
const SECTIONS: { title: string; body: string }[] = [
  {
    title: "Playing without an account",
    body: "You can play WordFlood without signing in. Nothing about you is saved. Words you submit are sent to a public dictionary service to check that they are real words.",
  },
  {
    title: "If you create an account",
    body: "We keep the username you choose, your password in protected form, and the scores you save with the time of each. We don't ask for an email address. Your username and scores appear on the public leaderboard, so don't use your real name. A forgotten password can't be recovered.",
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
      <Pressable
        accessibilityRole="link"
        onPress={() => {
          WebBrowser.openBrowserAsync(PRIVACY_POLICY_URL).catch(() => {});
        }}
        className="min-h-[44px] items-center justify-center active:opacity-60"
      >
        <Text className="text-[17px] text-primary underline">Read the full privacy policy</Text>
      </Pressable>
    </ScrollView>
  );
}
