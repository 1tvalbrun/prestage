Paste this into your coding agent from the repo root, with this folder copied into the repo
(for example at `docs/marketing-handoff/`):

---

Build the Prestage marketing site from the handoff in `docs/marketing-handoff/`.

1. Read `docs/marketing-handoff/HANDOFF.md` fully before writing code. Follow its five rules exactly.
2. `docs/marketing-handoff/reference/index.html` and `faq.html` are the source of truth for every
   value. Open them in Chrome to see the intended result.
3. Create the marketing app at `apps/www` (Next.js App Router, TypeScript), or as a standalone Next.js
   app if the monorepo isn't set up yet. Routes: `/` and `/faq`.
4. First pass is a faithful port: same structure, same class names, same inline values, all
   `@keyframes` and animation rules copied verbatim into a global stylesheet. Do not re-time or
   re-implement any animation in JavaScript, GSAP or Framer Motion.
5. Render the shot as a fixed 1440×900 canvas inside a sticky 100vh stage, scaled uniformly to fit
   the viewport, with the window as the scroller.
6. Load Inter, Newsreader and JetBrains Mono with `next/font/google`. Keep kerning off on the room
   caption, because the 30% dive depends on that text width.
7. Use plain `<img>` inside the shot; copy `reference/images/counterpart-face.jpg` to `public/images/`.
8. Keep every placeholder and `[bracketed]` text as is. Don't invent copy, stats or portraits.
9. When done, walk through the "Done when" checklist in HANDOFF.md and tell me which items pass,
   which don't, and why.
