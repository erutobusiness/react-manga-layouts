# Changelog

All notable changes to `react-manga-layouts` are documented in this file.

## [0.1.0] - 2026-12-28

### Added
- **Pure TypeScript Geometry Core (`react-manga-layouts/core`)**:
  - Recursive BSP split tree evaluator (`computePageLayout`) with exact normal-offset diagonal gutters (`<= 0.5px` error), equal-ratio fair width/height distribution, and automatic slant angle dampening against polygon collapse or self-intersection.
  - Full-bleed (`bleed`) trim extension replaying internal split half-planes along slanted lines to page edges, with automatic omission of outer trim borders.
  - Eight manga/print format presets (`b5`, `a4`, `a5`, `tankobon`, `shiroku`, `yonkoma`, `square`, `wide`) and 6 deterministic SVG ink border styles (`solid`, `none`, `double`, `dashed`, `rounded`, `rough`).
- **Five-Layer Manga Page & Spread Components**:
  - `MangaPage`, `KomaTier`, `KomaSplit`, `KomaFrame` keeping DOM order equal to logical reading order (`1..N`) across both `rtl` and `ltr` layouts, with automatic responsive `stack` mode for narrow viewports.
  - `KomaBreakout` portal escaping panel `clip-path` bounds with optional CLIP STUDIO PAINT-style `whiteBacking` ink masking and `breakout` / `dialogue` layer targeting.
  - `KomaInset` floating inset panels (重ねコマ) with crisp paper halo margins.
  - `MangaSpread` double-page spreads with RTL/LTR ordering, automatic `gutter`/`outer` bleed side resolution, spine fold shading, spread-spanning overlays, and responsive `spread` / `single` / `stack` switching.
- **Guided Reading & Presets**:
  - `GuidedReader` and `useKomaReader` for smooth zoom-and-pan panel-by-panel reading with spotlight dimming and RTL/LTR keyboard controls.
  - `MangaTemplate`, `MANGA_PRESETS` (7 Japanese commercial manga templates), and `SPREAD_PRESETS`.
- **Vertical-Scroll Webtoon Engine**:
  - `WebtoonStrip`, `WebtoonBeat`, `WebtoonLayer`, and `WebtoonBridge` supporting container-proportional vertical pacing (`none`..`cliffhanger`), slanted/bleed frames, inter-panel gradient transitions, vertical gutter bridges, and Baseline 2026 CSS Scroll-Driven reveal & parallax animations with `prefers-reduced-motion` support.
- **Interactive Studio, AI Docs & 3-Tier Visual QA**:
  - Storybook 10 `Showcase/KomaStudio` visual builder with live JSX generation.
  - `public/llms.txt` and `public/llms-full.txt` published alongside Storybook and npm package files.
  - 3-tier automated visual QA (`visual-qa/contracts.json`, `visual-qa/RUBRIC.md`, `scripts/visual-qa.mjs`) generating 2× zoom contact sheets in real headless Chromium.
