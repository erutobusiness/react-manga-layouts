# react-manga-layouts Architecture & Design

## 1. Mission & Boundary
`react-manga-layouts` is a zero-dependency React layout engine dedicated to **Japanese manga panel composition and vertical-scroll Webtoons**:
- Page geometry, asymmetrical gutters, recursive diagonal BSP splits, full-bleed trim extensions, and SVG frame ink strokes.
- Logical reading order (`rtl` / `ltr`) aligned with DOM order across desktop spreads, single pages, mobile stacks, and panel-by-panel Guided View.
- 5-layer manga stacking model (paper, clipped art, synchronized SVG borders, breakout layer with optional white backing, and overlay/inset layer).
- Vertical-scroll Webtoon pacing, CSS Scroll-Driven Animations (`animation-timeline: view()` / `scroll()`), multi-layer parallax, and inter-panel background transitions.

Visual effects (speech bubbles, speed lines, manpu, onomatopoeia, screentones, transitions) belong to the sibling package `react-manga-effects`. Both packages have zero dependency on each other and interoperate cleanly through DOM composition, `data-manga-layer` attributes, and `--manga-*` CSS custom properties.

## 2. Core Geometry Engine (`src/core/`)
- Operates in an isotropic page coordinate space (`referenceWidth = 600` by default; e.g., B5 `182/257` resolves to `600 × 847.25`) so angles in degrees and normal-offset gutters remain visually exact at every aspect ratio.
- Evaluates a recursive BSP split tree (`SplitNode` / `PanelNode`) using Sutherland-Hodgman convex half-plane clipping.
- Distributes slices after deducting `(k - 1) * gutter` so equal ratios always produce equal visual panel widths/heights.
- Applies automatic angle dampening if a requested slant would collapse a sibling panel or cause adjacent dividers to cross inside the parent polygon.
- Stores internal split half-planes per leaf panel and replays them against a bleed-expanded initial rectangle so full-bleed (`bleed`) panels extend smoothly along slanted lines right to the page trim edge, while omitting outer trim borders automatically.

## 3. Five-Layer Manga Stack
Every `<MangaPage>` creates an isolated stacking context with five explicit layers:
1. `data-manga-layer="paper"`: Page paper, dark flashback canvas, or full-page background.
2. `data-manga-layer="art"`: Panel content boxes positioned at each panel's bounding box (`boundsPercent`) and clipped with a local-coordinate `clip-path: polygon(...)`.
3. `data-manga-layer="border"`: Synchronized SVG frame strokes (`solid`, `none`, `double`, `dashed`, `rounded`, `rough`) with bleed-edge omission.
4. `data-manga-layer="breakout"`: Portal mount target for `<KomaBreakout layer="breakout">` characters/weapons that escape panel clip bounds, with optional white-ink backing (`whiteBacking`) inspired by CLIP STUDIO PAINT workflows.
5. `data-manga-layer="overlay"`: Portal mount target for `<KomaBreakout layer="dialogue">` speech bubbles/SFX and floating `<KomaInset>` inset panels.

## 4. Reading Order & Responsive Modes
- Children are always authored and rendered in DOM reading order (`1..N`).
- In `rtl` mode, the geometry engine places panel 1 on the right and subsequent siblings leftward without mutating DOM order, and applies progressive `reading-flow` CSS hints.
- Four viewing modes are supported from one page definition: `spread`, `single`, `stack` (mobile single-column in reading order), and `guided` (`GuidedReader` + `useKomaReader` smooth zoom/pan panel navigation).

## 5. Webtoon Vertical-Scroll System
- Pacing presets (`none`, `tight`, `normal`, `pause`, `scene`, `cliffhanger`) scale proportionally with strip container width (`cqi` with pixel fallback).
- Reveal effects and `WebtoonLayer` depth parallax use native CSS Scroll-Driven Animations (`@supports (animation-timeline: view())`) and disable cleanly under `prefers-reduced-motion: reduce`.
- `WebtoonBeat` supports inter-panel gradient transitions and `WebtoonBridge` allows dialogue/SFX to span vertical gutters.

## 6. Three-Tier Visual QA Gate
1. **Tier 1 (Vitest geometry contracts)**: Normal-direction gutter accuracy (`<= 0.5px`), zero self-intersection, convexity, RTL/LTR coordinate ordering, bleed trim reach, and inset polygon clearances.
2. **Tier 2 (Playwright real-browser audit)**: Zero runtime errors, SVG `getBBox()` containment, mobile stack vertical order matching DOM reading order, breakout visibility outside panel bounds, Webtoon scroll styles, and guided view transforms.
3. **Tier 3 (2× zoom close-up contact sheets)**: Generated in `qa-artifacts/` for visual review of diagonal gutter parallelism, miter corners, spine transitions, and breakout masking.
