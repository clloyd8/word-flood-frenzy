import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";

import { ground, useAppColorScheme } from "@/lib/theme";

/** The sky-to-sand ground, edge to edge behind a screen's content. */
export function SunsetGround() {
  const scheme = useAppColorScheme();
  return <LinearGradient colors={ground[scheme]} style={StyleSheet.absoluteFill} pointerEvents="none" />;
}
