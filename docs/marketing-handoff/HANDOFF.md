# Prestage marketing site — build handoff

This package turns the approved design mock into the production marketing site
(`prestageprep.ai`). The goal of the first pass is **fidelity**: the site must look
and scroll exactly like the mock. Changes come after it matches.

## What's in this package

| Path | What it is |
|---|---|
| `reference/index.html` | **Source of truth.** The approved landing page as a standalone page. Open it in Chrome and scroll inside the 1440×900 frame. |
| `reference/faq.html` | The FAQ page. |
| `reference/images/counterpart-face.jpg` | The only image (stand-in for the hiring-manager counterpart). |
| `HANDOFF.md` | This spec. |

Every color, size, position, keyframe and timing value you need is in
`reference/index.html`. When this doc and the reference disagree, the reference wins.

---

## 1. Stack and where it lives

- Next.js (App Router) + React + TypeScript, Tailwind v4 available but not required for the shot.
- Lives in the Prestage monorepo as `apps/www` (the app moves to `apps/app` on `app.prestageprep.ai`).
  If the monorepo isn't set up yet, build it as a standalone Next.js app first; moving it in later is trivial.
- Deployed as its own Vercel project, Root Directory `apps/www`, domain `prestageprep.ai` (+ `www` redirect).
- Routes: `/` (landing), `/faq`.

---

## 2. The five rules that keep it identical

### Rule 1: Keep the animation engine. Port the CSS, don't re-animate it.
The whole shot runs on **native CSS scroll-driven animations** (`view-timeline` +
`@keyframes` + `animation-range`). There is no JavaScript in the animation.

- Copy every `@keyframes` block and every animation rule from the `<style>` in
  `reference/index.html` **verbatim** into a global stylesheet (e.g. `apps/www/app/shot.css`).
- Keep the same class names on the same elements (`.bg`, `.frame`, `.room`, `.cap-chip`,
  `.resume`, `.paper`, `.escene`, `.lanes`, `.world`, `.lframe`, `.ln1`–`.ln4`, `.li1`–`.li4`,
  `.lane-col`, `.ftag`, `.lstage`, `.c4`, etc.).
- Do **not** rebuild the timing in GSAP, Framer Motion or a scroll listener. The percentages
  are tuned against each other; re-timing will break the invisible swaps.

### Rule 2: The shot is a fixed 1440×900 canvas, scaled to fit.
All shot coordinates are absolute pixels on a 1440×900 canvas, and the invisible swaps depend
on exact pixel alignment. So:

- `.track` = the tall scroll container (`height: 11900px`, `view-timeline: --story block`).
- Inside it, the sticky stage: `position: sticky; top: 0; height: 100vh; overflow: hidden`.
- Inside the stage, a **1440×900 canvas** holding every layer exactly as in the reference,
  scaled uniformly to fit the viewport and centered:
  `transform: scale(min(100vw / 1440px, 100vh / 900px))` (compute in a tiny `useLayoutEffect`
  + resize listener, or with CSS `min()` and container units). Letterbox with `#0D0F13`.
- In the reference the page scrolls a 1440×900 `div`; in production the **window** scrolls.
  The view timeline works the same way. Only `.track` moves; nothing inside the canvas changes.
- Percentages are relative to the timeline's `contain` range, so a different viewport height
  doesn't change the choreography.

### Rule 3: Fonts are part of the geometry.
The "30%" dive aims at a point computed from real text width:
`"I see you increased retention by "` in **Inter 500, 26px, kerning off** = **405.02px**.
That gives the anchor **(728.02px, 649px)** used by `.room` and `.resume` (`transform-origin`)
and the translate `(-8.02px, -199px)`.

- Load fonts with `next/font/google`: **Inter** (400/500/600), **Newsreader** (optical size
  axis, 400/500 + italic 400), **JetBrains Mono** (400/500). Expose them so `.serif` and `.mono`
  resolve to them, and the body is Inter.
- Keep `font-kerning: none; font-feature-settings: 'kern' 0, 'calt' 0` on the room caption.
- If you ever change that caption, font or size, recompute: `anchorX = 248 + 36 + textWidth + chipWidth/2`
  (chip = 3em). Then `translateX = 720 − anchorX`, and the resume paper's left = `anchorX − 117.5`.

### Rule 4: Plain `<img>` inside the shot.
Use plain `<img>` (not `next/image`) for every image inside the animated canvas so no wrapper
elements or layout changes sneak in. Preload the face image (`<link rel="preload" as="image">`).
`object-fit: cover; object-position: 50% 30%` everywhere the face appears. The avatar-circle → face
swap only works because both use the same image, fit and position.

### Rule 5: Port first, refactor second.
First pass: transcribe the markup into JSX with the same structure, the same class names and the
same inline values (inline `style` → JSX style objects is fine). Only once it matches side by side
should you move styles into CSS modules or Tailwind.

---

## 3. Page structure (components)

```
app/page.tsx
  <Shot>                     ← .track (sticky stage + 1440×900 canvas)
    <Bg />                   ← .bg   (light → dark → white → light)
    <Room>                   ← .room (dive transform)
      <RoomChrome />         ← .chrome: top bar, left rail, transcript panel, bottom bar
      <FaceFrame />          ← .frame: hero card → full bleed → room video; captions
    </Room>
    <HeroLeft />             ← .hero-left: nav, lane chips, headline, CTAs
    <EScene>                 ← .escene (zoom into the avatar circle)
      <Resume />             ← .resume: brief card + .paper (the resume)
      <ELeft />              ← "Your counterpart only asks what your materials can back up."
    </EScene>
    <Lanes>                  ← .lanes
      <World>                ← .world: the "Pick your room" page; camera starts zoomed into card 4
        <PickerHeader />
        <RoomCard lane=0..2 /> (static mini lane screens, scale .25)
        <RoomCard lane=3 live />  ← .c4 holds the LIVE lane stage (.lstage, .lframe, .lane-col)
      </World>
    </Lanes>
  </Shot>
  <SiteNav />                ← sticky white header, appears after the shot
  <Debrief /> <HowItWorks id="how" /> <Trust id="trust" /> <Closing /> <Footer />
app/faq/page.tsx             ← FAQ page (same SiteNav)
```

### Template → React mapping
The mock used a small template language. Equivalents:

| In the mock | In React |
|---|---|
| `{{ctaLabel}}` / `[data-cta]` | `const [lane, setLane] = useState(0)`; label = `"Request access for " + ["interview practice","founder pitches","sales pitches","audit prep"][lane]` |
| `data-lane="N"` on the room cards | `onClick={() => setLane(N)}` |
| `[data-ring="N"]` | render the selection ring when `lane === N` |
| `<details>/<summary>` on FAQ | keep native `<details>` |

Lift `lane` into a small context so the picker, the sticky nav button and future request-access
flow share it.

---

## 4. Timeline reference

Shot scroll distance: track 11,900px → contain range ≈ 11,000px at a 900px viewport.
Beats 1–3 use `animation-range: contain 0% contain 46.3636%` (their keyframes are 0–100% of that
slice). Beats 4–6 use the full `contain 0% contain 100%` range.

| Approx. scroll (900px viewport) | What happens | Key classes |
|---|---|---|
| 0 | Hero: headline left, face card right with the 30% question | `.hero-left`, `.frame`, `.hero-cap` |
| 0 → ~800 | Lights down; the face card goes full bleed | `.bg`, `.frame`, `heroOut` |
| ~800 → ~1,530 | Pull back: the Prestage room builds around the face | `.chrome`, `.room-cap`, `.t1–.t3`, `.n1–.n2` |
| ~2,040 → ~2,240 | "30%" lights up as a citation | `.cap-chip`, `.cite` |
| ~2,240 → ~2,860 | Dive into the 30%; white fills the screen | `.room` (scale 14), chip box-shadow |
| ~2,860 → ~3,570 | Come out of the same 30% on the resume | `.resume` (scale 21.41 → 1), `.r-chip` |
| ~3,770 → ~4,590 | The resume slides into "What the interviewer will read" | `.paper`, `.brief-card`, `.e-left` |
| ~5,300 → ~6,200 | Zoom into the avatar circle; the live frame grows from 32px | `.escene` (scale 53.125), `.lframe` |
| ~6,200 → ~6,500 | Circle settles into the lane frame | `.lframe`, `.lstage` bg |
| ~6,600 → ~9,500 | Faces change: interview → founder → sales → audit | `.ln1–.ln4`, `.li1–.li4` |
| ~9,515 → ~10,780 | Camera pulls back: the lane screen was the Audit card | `.world` (scale 4 → 1), `.c4` radius |
| 11,000 | Shot ends; the page scrolls normally | — |

Geometry worth knowing:
- Avatar circle in the brief card: 32×32 at **(784, 136)**. The live `.lframe` starts there, grows to a
  1700px circle at (−130, −400), then settles at (96, 104, 600×692).
- `.world` start: `translate(-3984px, -1860px) scale(4)`, so card 4 (996, 465, 360×225) fills the screen.
  Each card holds a 1440×900 lane screen at `scale(0.25)`.

---

## 5. Browser support

- Scroll-driven animations work in Chrome/Edge (115+) and Safari 26+.
- Everything else gets the existing `@supports not (animation-timeline: scroll())` fallback
  (static first frame, short track). Keep it. Don't add a polyfill in the first pass.
- Not in the mock yet: a `prefers-reduced-motion` version and a mobile choreography. Leave them as
  follow-ups; don't change the desktop shot to accommodate them.

---

## 6. Placeholders and follow-ups (do not invent content)

- Investor, buyer and assessor portraits are labeled placeholders → real counterpart portraits from the app.
- Cole Merritt stands in for the hiring manager → interview counterpart portrait/clips.
- Resume, deck, proposal and policy contents are fictional sample data.
- Trust card "Your materials stay yours" and some FAQ answers contain `[brackets]` → real copy before launch.
- All "Request access" buttons are `href="#"` → later: request-access modal writing to Convex + Resend confirmation from noreply@.
- "Watch a session" has no target yet.
- "Sign in" → `https://app.prestageprep.ai/sign-in` once the app moves.
- Logo is rebuilt in CSS → swap for the SVG when available.
- Stills → video clips later (host on a video service, not Vercel).

---

## 7. Done when

1. `reference/index.html` and the Next.js page are open side by side in Chrome at 1440×900 and
   match at every row of the timeline table above (hero, full bleed, room, citation, white,
   resume, brief card, avatar zoom, each lane, the pull-back, the picker, every static section).
2. The two invisible swaps are invisible: the 30% caption → resume, and the avatar circle → face.
3. Clicking a room card moves the blue ring and updates every "Request access for …" label.
4. Header links reach `#how`, `#trust` and `/faq`; the header never covers a section title.
5. `/faq` matches `reference/faq.html`.
6. Lighthouse on `/`: no layout shift from fonts (use `next/font`), images preloaded.
