// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { Play_400Regular, Play_700Bold, useFonts } from "@expo-google-fonts/play";
import Constants from "expo-constants";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useLayoutEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovableApiGate } from "../components/lovable-api-gate";
import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { ExpandHost } from "../components/ui/ExpandCard";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { ground, navigationThemes, useAppColorScheme, useThemeColors } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  const colors = useThemeColors();
  const [fontsLoaded, fontError] = useFonts({ Play_400Regular, Play_700Bold });

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  // The Play faces are bundled with the app, so this is a few frames; on a load error the system face stands in.
  if (!entranceReady || (!fontsLoaded && !fontError)) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <ExpandHost>
                  <LovableApiGate>
                    <Stack
                      screenOptions={{
                        headerShown: false,
                        ...platformStackOptions,
                      }}
                    >
                      <Stack.Screen name="index" />
                      <Stack.Screen
                        name="leaderboard"
                        options={{
                          title: "Leaderboard",
                          headerShown: true,
                          headerShadowVisible: false,
                          headerBackTitle: "Game",
                          headerTitleStyle: { fontFamily: "Play_700Bold" },
                          // The bar takes the sky colour the screen's ground starts with, so the two read as one.
                          headerStyle: { backgroundColor: ground[scheme][0] },
                        }}
                      />
                      <Stack.Screen
                        name="rules"
                        options={{
                          title: "How to Play",
                          headerShown: true,
                          headerShadowVisible: false,
                          presentation: "formSheet",
                          sheetAllowedDetents: [0.75, 1],
                          sheetGrabberVisible: true,
                          headerTitleStyle: { fontFamily: "Play_700Bold" },
                          contentStyle: { backgroundColor: colors.card },
                          ...(Platform.OS === "web" ? { headerStyle: { backgroundColor: colors.card } } : {}),
                        }}
                      />
                      <Stack.Screen
                        name="account"
                        options={{
                          title: "Account",
                          headerShown: true,
                          headerShadowVisible: false,
                          presentation: "formSheet",
                          sheetAllowedDetents: [0.75, 1],
                          sheetGrabberVisible: true,
                          headerTitleStyle: { fontFamily: "Play_700Bold" },
                          contentStyle: { backgroundColor: colors.card },
                          ...(Platform.OS === "web" ? { headerStyle: { backgroundColor: colors.card } } : {}),
                        }}
                      />
                      <Stack.Screen
                        name="privacy"
                        options={{
                          title: "Privacy",
                          headerShown: true,
                          headerShadowVisible: false,
                          presentation: "formSheet",
                          sheetAllowedDetents: [0.75, 1],
                          sheetGrabberVisible: true,
                          headerTitleStyle: { fontFamily: "Play_700Bold" },
                          contentStyle: { backgroundColor: colors.card },
                          ...(Platform.OS === "web" ? { headerStyle: { backgroundColor: colors.card } } : {}),
                        }}
                      />
                    </Stack>
                  </LovableApiGate>
                </ExpandHost>
                <ToastHost />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
