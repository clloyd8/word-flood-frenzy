# Fix the website freezing after sign-in and when returning to the tab

## What is going wrong

I reproduced this in the preview. As soon as a player is signed in, the website starts re-checking who is signed in in an endless loop: about 4,000 checks in 12 seconds, against 1 for a signed-out visitor. The page becomes so busy that taps and clicks, such as New Game or Play Again, often don't register. Coming back to the tab triggers the same check again, which is why it also shows up there.

Two smaller things add to the "timed out" feeling:

- Letters keep dropping while the sign-in window is open, so a round can end while someone is typing their password.
- Letters keep dropping while the tab is in the background, so a round can end while the player is away.

## What will change

1. Stop the endless sign-in check, so a signed-in player's game runs as smoothly as a signed-out one.
2. Pause the round while the sign-in window is open, the same way it already pauses for the rules.
3. Pause the round while the tab is hidden, and resume when the player returns.
4. Keep everything else as it is: scoring, letter speed, saving scores, the leaderboard.

The phone app does not have the endless check (it signs in differently). For step 3, I will check how the phone app behaves when it goes to the background and make it pause the same way if it doesn't already, so both play alike.

## How I will check it

- Signed in, play a round in the preview: the sign-in check runs once or twice instead of thousands of times, and New Game and Play Again start a fresh round.
- Signed in, switch away from the tab and back: the board is as I left it, the round continues, and New Game works.
- Open the sign-in window mid-round: no new letters arrive until it closes.
- A score still saves after a finished round, and a score earned before signing in still saves once after signing in.

## Technical details

- Cause: `AuthHandler` subscribes to `supabase.auth.onAuthStateChange` in an effect whose dependencies include `onScoreSaved`, an inline arrow re-created on every `Index` render. Each subscription emits `INITIAL_SESSION` with a freshly parsed `user` object, `setUser` re-renders `Index`, the arrow changes, and the effect re-subscribes.
- Fix in `src/components/auth/AuthHandler.tsx`: subscribe once (empty dependency list), read `pendingScore` and the callbacks through refs, and defer the pending-score save out of the auth callback with `setTimeout(…, 0)` so no backend call runs inside it.
- In `src/pages/Index.tsx`: keep the user in state only when its id changes, wrap `onScoreSaved` in `useCallback`, add `showAuthModal` and a `document.hidden` flag (set from a `visibilitychange` listener inside an effect) to `isPaused`.
- In `src/hooks/useGameState.tsx`: reset the last-letter time when a pause ends, so a letter does not drop the instant the round resumes.
- Phone: check `expo/lib/game/useGame.ts` for background handling and add an `AppState` pause if missing, mirroring the website.
- Verify with a Playwright run that counts auth events and plays through New Game, plus the existing tests and the build entry.
