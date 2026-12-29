import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/integrations/supabase/client";
import { checkUsername, deleteAccount, getMyProfile } from "@/lib/api.gen";
import { hasPendingScore } from "@/lib/pending-score";
import { signIn, signOut, useSession } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";
import { signInIdentifierToEmail, USERNAME_MESSAGES, usernameFormatError, usernameToEmail } from "@/lib/username";

type Mode = "signIn" | "signUp";
const MODES: { label: string; value: Mode }[] = [
  { label: "Sign In", value: "signIn" },
  { label: "Sign Up", value: "signUp" },
];

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { session, loading } = useSession();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-card"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: space.margin, paddingBottom: insets.bottom + space.margin, gap: space.inset }}
      >
        {loading ? <View className="h-[120px] rounded-control bg-muted" /> : session ? <SignedIn /> : <SignedOut />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SignedOut() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signIn");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const name = username.trim();
    if (!name || !password) return setError("Enter your username and password.");
    if (mode === "signUp") {
      const formatError = usernameFormatError(name);
      if (formatError) return setError(formatError);
      if (password.length < 6) return setError("Use a password of at least 6 characters.");
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === "signIn") {
        await signIn(signInIdentifierToEmail(name), password);
      } else {
        // The backend enforces the same rules at sign-up; asking first gives a clear reason.
        const check = await checkUsername({ username: name });
        if (!check.ok) {
          // A reason this build doesn't know reads as "not allowed".
          const reason = check.reason === "format" || check.reason === "taken" ? check.reason : "blocked";
          setError(USERNAME_MESSAGES[reason]);
          return;
        }
        // The username travels with sign-up, as on the website, so the leaderboard profile gets it.
        const result = await supabase.auth.signUp({ email: usernameToEmail(name), password, options: { data: { username: name } } });
        if (result.error) throw result.error;
      }
      router.back();
    } catch (e) {
      const message = e instanceof Error ? e.message.toLowerCase() : "";
      setError(
        message.includes("invalid login")
          ? "That username and password don't match an account."
          : message.includes("already registered")
            ? USERNAME_MESSAGES.taken
            : message.includes("password")
              ? "That password can't be used. Try a longer or less common one."
              : mode === "signIn"
                ? "Couldn't sign you in. Check your connection and try again."
                : "Couldn't create your account. Try another username, or check your connection.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Text className="text-[17px] leading-6">
        {hasPendingScore()
          ? "Sign in to save the score from your last round to the leaderboard."
          : "Sign in to save your scores to the leaderboard. Your WordFlood website account works here too."}
      </Text>
      <SegmentedControl options={MODES} value={mode} onChange={(next) => { setMode(next); setError(null); }} />
      <Field label="Username">
        <Input
          value={username}
          onChangeText={setUsername}
          placeholder={mode === "signIn" ? "Enter your username" : "Choose a username"}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={mode === "signUp" ? 20 : undefined}
          textContentType="username"
          autoComplete="username"
        />
        {mode === "signUp" ? (
          <Text className="text-[13px] leading-[18px] text-muted-foreground">Other users can see your username. Don't use your real name.</Text>
        ) : null}
      </Field>
      <Field label="Password">
        <Input
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry
          textContentType={mode === "signIn" ? "password" : "newPassword"}
          autoComplete={mode === "signIn" ? "current-password" : "new-password"}
          onSubmitEditing={submit}
        />
        {mode === "signUp" ? (
          <Text className="text-[13px] leading-[18px] text-muted-foreground">Remember your password. It can't be recovered.</Text>
        ) : null}
      </Field>
      {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
      <Button className={busy ? "min-h-[52px] opacity-50" : "min-h-[52px]"} disabled={busy} onPress={submit}>
        {busy ? (mode === "signIn" ? "Signing in..." : "Creating account...") : mode === "signIn" ? "Sign In" : "Sign Up"}
      </Button>
      <PrivacyLink />
    </>
  );
}

function SignedIn() {
  const router = useRouter();
  const toast = useToast();
  const [username, setUsername] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyProfile().then((profile) => setUsername(profile.username)).catch(() => {});
  }, []);

  const remove = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount();
      await signOut();
      toast.show({ message: "Account deleted" });
      router.back();
    } catch {
      setError("Couldn't delete your account. Check your connection and try again.");
      setDeleting(false);
    }
  };

  return (
    <>
      <View className="gap-inline">
        <Text className="font-play-bold text-[22px]">{username ?? " "}</Text>
      </View>
      <Text className="text-[17px] leading-6">Your scores are saved to the leaderboard when a round ends.</Text>
      <Button variant="tinted" className="min-h-[52px]" onPress={async () => { await signOut(); router.back(); }}>
        Sign Out
      </Button>
      <PrivacyLink />
      <View className="mt-group gap-item">
        {confirming ? (
          <>
            <Text className="text-[15px] leading-5">
              This permanently deletes your account and every score you saved, on the phone app and the website. It can't be undone.
            </Text>
            {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
            <Pressable
              accessibilityRole="button"
              disabled={deleting}
              onPress={remove}
              className="min-h-[52px] items-center justify-center rounded-control bg-destructive active:bg-destructive/90"
            >
              <Text className="font-play-bold text-destructive-foreground">{deleting ? "Deleting..." : "Delete Permanently"}</Text>
            </Pressable>
            <Button variant="ghost" disabled={deleting} onPress={() => setConfirming(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => setConfirming(true)}
            className="min-h-[44px] items-center justify-center rounded-control active:bg-destructive/10"
          >
            <Text className="text-[15px] text-destructive">Delete Account</Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="gap-inline">
      <Text className="text-[15px] text-muted-foreground">{label}</Text>
      {children}
    </View>
  );
}

function PrivacyLink() {
  const router = useRouter();
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push("/privacy")} className="min-h-[44px] items-center justify-center">
      <Text className="text-[15px] text-muted-foreground underline">Privacy</Text>
    </Pressable>
  );
}
