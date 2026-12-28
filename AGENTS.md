# Project rules

- The app runs on TanStack Start with file-based routes under `src/routes/`; add pages there, not in a central route config. Why: the route tree is generated from those files.
- Design tokens, fonts and animations live in `src/styles.css` (Tailwind v4 `@theme`); there is no `tailwind.config.ts`. Why: Tailwind v4 reads its config from CSS.
- Head tags (title, meta, fonts, icons) are set in `head()` of `src/routes/__root.tsx`; there is no `index.html`. Why: pages are server-rendered.
- Code touching `window`, `document` or storage must run inside effects or handlers, never at module scope. Why: modules are evaluated on the server.
- The phone app lives in `expo/` (Expo Router, NativeWind) beside the web app. Why: one project serves website, iPhone and Android on one backend.
- Phone code reads and writes data only through operations declared under `src/routes/api/public/` and the generated `expo/lib/api.gen.ts`; its backend client is for sign-in only. Why: installed phone builds keep calling the contract they shipped with.
- Game rules exist twice, in `src/utils/` (web) and `expo/lib/game/` (phone); change both together. Why: both must play and score identically.
- Phone ads go only through `expo/lib/ads.ts` and `expo/components/AdBanner.tsx`, and never show during a round. Why: one switch turns AdMob on without touching game code.
- When AdMob is enabled, every ad request must be tagged child-directed and limited to non-personalized ads. Why: the app is for all ages and the public privacy policy at `/privacy` promises this.
