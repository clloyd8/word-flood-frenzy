# Migrate Word Flood to TanStack Start

## Where the project stands

Word Flood is not on TanStack Start yet. It runs on the Classic setup (React 18, Vite, React Router), so it is eligible for the migration.

## What you will get

- The game looks and plays exactly as it does today: same board, scoring, countdown, rules, sign in and leaderboard.
- Pages are prepared on the server before they reach the browser, which helps search engines and link previews for wordflood.app.
- Accounts, scores and the leaderboard stay in Lovable Cloud, untouched.

## What will be carried over

- Page title, description, Google site verification tag, favicon, share image and the Play font.
- The tropical beach colours, gradient background, custom app colours and the shake animation for invalid words.
- The single game page at `/`, plus a proper "page not found" screen for any other address.
- Sign in, sign up and the saved session.

## Steps

1. Confirm the project builds cleanly as it is. If it does not, stop before changing anything and report the error.
2. Swap the framework files for the TanStack Start versions and update the dependencies.
3. Re-apply the custom colours, background gradient, fonts and animations on top of the new styling setup.
4. Recreate the game page and the app shell (notifications, tooltips, data loading) in the new structure.
5. Move the page title, description and other head tags into the new setup.
6. Make sign-in storage safe for server rendering.
7. Reinstall, build, type-check and load the game to confirm it renders and plays.
8. Switch publishing over to the new setup.

## Things to know

- The migration uses credits.
- Nothing is published automatically; the live site at wordflood.app changes only when you publish.
- If anything looks off afterwards, reverting this message from chat history restores the project as it was.

## Technical details

- Runs the built-in `migrate-to-tanstack` workflow: preflight `bun run build`, project scan, scaffold swap, `package.json` merge, removal of `index.html` / `src/main.tsx` / `src/App.tsx` / `tailwind.config.ts` / `postcss.config.js` / `tsconfig.app.json` / `tsconfig.node.json`.
- Routes: one flat route (`/` -> `src/routes/index.tsx` rendering `src/pages/Index.tsx`), no nested routes, no auth-gating wrappers around routes, no `useSearchParams`. `react-router-dom` is imported only in `src/App.tsx`.
- `src/routes/__root.tsx`: `QueryClientProvider` -> `TooltipProvider` -> `Toaster` + `Sonner` -> `Outlet`, with `head()` carrying the tags from `index.html`, `notFoundComponent` and `errorComponent`. Stock `QueryClient`, nothing to port from `main.tsx`.
- Theme: Tailwind v3 -> v4. Custom tokens from `src/index.css` and `tailwind.config.ts` (`app-*`, `water-*`, `coral`, `tropical-*`, `font-play`, `shake`) re-applied in `src/styles.css` and recorded in the theme-port artifact; v4 class-rename sweep across `src/`.
- React 18 -> 19 and strict TypeScript; resulting type errors (e.g. `user` state in `Index.tsx`, `any` usages) fixed during the type-check gate.
- Supabase client: the `storage: localStorage` access is guarded for SSR by the migration script. No edge functions exist, so there is nothing to convert; database migrations are untouched.
- No PWA or service worker, no browser-only rendering libraries flagged.
