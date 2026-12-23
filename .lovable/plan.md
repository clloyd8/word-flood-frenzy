# Match the mobile app name to Apple

Change the mobile app's display name to **WordFlood: Word Game**, exactly as registered in the owner's Apple account.

## Changes

- Update `expo.name` in `expo/app.json`, currently **Word Flood**, to **WordFlood: Word Game**. This sets the shared display name for iPhone and Android.
- Keep the bundle identifier, Android package, slug, URL scheme, icons, website branding, game wording, accounts and game behaviour unchanged.
- No store listing file was found under `expo/`; do not create one or change the Apple account for this rename.

## Verification

- Confirm the resolved Expo configuration uses the exact new display name and retains the existing identifiers.
- Check the relevant project validation after the change.

The updated name will be included in the next phone app build; it does not rename an already installed build.
