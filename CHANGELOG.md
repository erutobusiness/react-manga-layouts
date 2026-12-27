# Changelog

All notable changes to `react-manga-layouts` are documented in this file.

## [0.1.0] - 2026-12-28

### Added
- **Pure TypeScript Geometry Core (`react-manga-layouts/core`)**:
  - Recursive BSP split tree evaluator (`computePageLayout`) with exact normal-offset diagonal gutters (`<= 0.5px`), equal-ratio width/height distribution, automatic slant angle dampening, computed inscribed safe content rectangles (`computeInscribedRect`), and half-clipped breakout polygon generation (`computeBreakoutClipPathPage`).
  - Eleven formats including commercial B4 manuscript trim (`b4-commercial`) and continuous unified double-page spreads (`spread-b5`, `spread-tankobon`).
  - Nine deterministic ink frame styles (`solid`, `pen` G-pen corner overshoot, `double`, `dashed`, `rounded`, `rough`, `shattered` impact cracks, `fade` SVG feathered flashback mask, `none`), plus arbitrary `openEdges` and bleed-edge border omission.
- **Commercial 5-Layer Manga Page, Spread & Breakout System**:
  - `MangaPage`, `KomaTier`, `KomaSplit`, `KomaFrame` with DOM reading order (`1..N`), `safeContent` padding, unified spread `spineShadow`, and toggleable commercial `showManuscriptGuides` (inner live frame, tombo crosses, spine safety zone).
  - `KomaBreakout` supporting half-clipped edge escapes (`escapeEdges`) and smooth circular SVG `<feMorphology>` dilation `whiteBacking`.
  - Multi-shape `KomaInset` (`rect`, `slant`, `circle`, `diamond`, `hexagon`, `jagged`) and full-width diagonal `KomaCutIn` strips.
  - `MangaSpread`, `MangaReader` (all-in-one reader switching live between 3D page-turn spreads, single page, continuous vertical Webtoon scroll, and Guided View), `GuidedReader`, `useKomaReader`, `MangaTemplate`, and 8 commercial presets (`MANGA_PRESETS` including `unifiedSpreadBattle`).
  - Tactile print `paperTexture` (`magazine`, `tankobon`, `vellum`, `newsprint`, `halftone`) overlaid across paper, art, and borders via SVG grain filters, plus physical layered `bookEdge` fore-edges.
- **Official `react-manga-effects` Integration Showcase**:
  - `Showcase/WithMangaEffects` Storybook demos combining `react-manga-layouts` unified spreads and Webtoons with live `SpeechBubble`, `ConcentrationLines`, `BetaFlash`, `LinearSpeedLines`, `ScreenTone`, `Onomatopoeia`, `Manpu`, `ScreenShake`, and `FlashFade` while keeping both packages zero-dependency at runtime.
- **Hit-Webtoon Vertical-Scroll System**:
  - `WebtoonStrip`, `WebtoonBeat` (S-curve `left`/`right` alignment, width presets, `overlap`, angle-synced diagonal cuts, `breakout` slot, proportional spacing, inter-panel gradient transitions), `WebtoonLayer`, `WebtoonBridge`, `WebtoonStickyScene`, and `WebtoonDialogueRail`.
- **Interactive Studio, Ecosystem & 3-Tier Visual QA**:
  - Tailwind CSS v4 `@layer manga-layouts` stylesheet wrapping, React 19 `ref` passthrough, and deterministic `renderToString` SSR test suite (`src/test/ssr.test.tsx`).
  - Auto-generated `shadcn` registry (`public/r/*.json`, 7 items) with isolated strict `tsc --noEmit` verification (`npm run verify:pkg`).
  - Storybook 10 `Showcase/KomaStudio` builder, authentic monochrome manga & full-color Webtoon vector showcase stories, bilingual `README.md` / `README.ja.md`, `demo.png`, `public/llms.txt` / `public/llms-full.txt`, and 3-tier automated Visual QA with 2× close-up contact sheets.
