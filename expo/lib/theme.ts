import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Word Flood's idea: the logo's surf-poster sunset is the ground, tiles are white foam, and water rises.
export const palette = {
  light: {
    background: "#fbefd9",
    foreground: "#0c3b5e",
    card: "#fffaf0",
    cardForeground: "#0c3b5e",
    primary: "#f59e0b",
    primaryForeground: "#3b1d00",
    secondary: "#f3e3c7",
    secondaryForeground: "#0c3b5e",
    muted: "#f3e3c7",
    mutedForeground: "#544e5c",
    destructive: "#c81e14",
    destructiveForeground: "#ffffff",
    border: "#ead7b5",
    input: "#ffffff",
    success: "#047857",
    successForeground: "#ffffff",
    scrim: "#0c283e",
    scrimForeground: "#ffffff",
  },
  dark: {
    background: "#1d1230",
    foreground: "#fff4e3",
    card: "#2c1b3f",
    cardForeground: "#fff4e3",
    primary: "#fbbf24",
    primaryForeground: "#2a1500",
    secondary: "#3d2952",
    secondaryForeground: "#fff4e3",
    muted: "#3d2952",
    mutedForeground: "#cbb9d6",
    destructive: "#ff6b5e",
    destructiveForeground: "#2a0500",
    border: "#4a3560",
    input: "#3d2952",
    success: "#34d399",
    successForeground: "#04261a",
    scrim: "#0e081a",
    scrimForeground: "#ffffff",
  },
} as const;

// The sky-to-sand ground behind every screen, top to bottom.
export const ground = {
  light: ["#f9bf86", "#e39ab0", "#6bb9e2", "#c8eff9", "#f0e9c2"],
  dark: ["#3a1c3f", "#5a2347", "#27305f", "#161a3a", "#1d1230"],
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
