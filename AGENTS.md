# Project rules

- The app runs on TanStack Start with file-based routes under `src/routes/`; add pages there, not in a central route config. Why: the route tree is generated from those files.
- Design tokens, fonts and animations live in `src/styles.css` (Tailwind v4 `@theme`); there is no `tailwind.config.ts`. Why: Tailwind v4 reads its config from CSS.
- Head tags (title, meta, fonts, icons) are set in `head()` of `src/routes/__root.tsx`; there is no `index.html`. Why: pages are server-rendered.
- Code touching `window`, `document` or storage must run inside effects or handlers, never at module scope. Why: modules are evaluated on the server.
