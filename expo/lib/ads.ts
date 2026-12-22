import { Platform } from "react-native";

// Ad readiness for Google AdMob. Ads are off: nothing here loads an ad package yet.
//
// To turn ads on later:
//   1. Install react-native-google-mobile-ads and add its AdMob app IDs to app.json.
//   2. Load the package here behind the optional-native-module check, so builds without it still open.
//   3. Fill in the ad unit IDs and flip ADS_ENABLED for each platform.
// The two placements are already wired into the game: <AdBanner /> under the board and
// showInterstitial() between rounds. No ad is ever shown during a round.
const ADS_ENABLED: Record<string, boolean> = { ios: false, android: false };

export function adsEnabled(): boolean {
  return ADS_ENABLED[Platform.OS] ?? false;
}

/** The full-screen ad point between rounds. Resolves at once while ads are off. */
export async function showInterstitial(): Promise<void> {
  if (!adsEnabled()) return;
}
