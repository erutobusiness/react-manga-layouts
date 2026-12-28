# react-manga-layouts

> Zero-dependency React layout engine for commercial Japanese manga pages, continuous spine-crossing spreads, G-pen/shattered/fade ink frames, half-clipped breakouts with SVG white backing, diagonal cut-ins, Guided View, and vertical-scroll Webtoons.

[![npm](https://img.shields.io/npm/v/react-manga-layouts)](https://www.npmjs.com/package/react-manga-layouts)
[![license](https://img.shields.io/badge/license-MIT-blue)](https://github.com/erutobusiness/react-manga-layouts/blob/main/LICENSE)
[![size](https://img.shields.io/bundlephobia/minzip/react-manga-layouts)](https://bundlephobia.com/package/react-manga-layouts)
[![CI](https://github.com/erutobusiness/react-manga-layouts/actions/workflows/ci.yml/badge.svg)](https://github.com/erutobusiness/react-manga-layouts/actions/workflows/ci.yml)
[![Storybook](https://img.shields.io/badge/Storybook-Live%20Demo-ff4785?logo=storybook&logoColor=white)](https://erutobusiness.github.io/react-manga-layouts/)

**Live Interactive Demo (Storybook):** https://erutobusiness.github.io/react-manga-layouts/ | [日本語 README](https://github.com/erutobusiness/react-manga-layouts/blob/main/README.ja.md) | [llms.txt](https://erutobusiness.github.io/react-manga-layouts/llms.txt)

![react-manga-layouts Interactive Showcase](https://raw.githubusercontent.com/erutobusiness/react-manga-layouts/main/demo.png)

## Companion Library Architecture

- **`react-manga-layouts`** (this package): panel geometry, slanted equal-width gutters, RTL/LTR reading order, full-bleed trim extensions, double-page spreads, breakout & inset layers, Guided View, and Webtoon vertical scrolling.
- **[`react-manga-effects`](https://github.com/erutobusiness/react-manga-effects)**: decorative visual effects (speech bubbles, concentration & speed lines, manpu emotion marks, onomatopoeia, screen tones, and scene transitions).

Both packages have **zero runtime dependencies** on each other and combine cleanly through DOM composition, `data-manga-layer` attributes, and `--manga-*` CSS custom properties.

## Highlights

- **Zero runtime dependencies** (React 17 / 18 / 19 peer dependency only; plus a React-free `react-manga-layouts/core` geometry entry)
- **Authentic Japanese commercial manga grammar**: right-to-left (`rtl`) reading order aligned with DOM order, asymmetrical tier vs. column gutters (`rowGutter: 18` / `columnGutter: 8`), recursive diagonal BSP splits with exact normal-offset gutters, computed inscribed safe content rectangles (`safeContent` + `--koma-safe-*`), 11 paper formats including `b4-commercial` and unified 2-page `spread-b5`, plus toggleable commercial manuscript guides (`showManuscriptGuides` inner frame, tombo crosses, spine safety zone)
- **9 procedural ink frame styles & open edges**: `solid`, `pen` (hand-ruled G-pen corner overshoot), `double`, `dashed`, `rounded`, `rough`, `shattered` (impact fracture cracks), `fade` (SVG feathered flashback mask), and `none`, plus arbitrary `openEdges` and automatic bleed-edge omission
- **CLIP STUDIO PAINT-inspired 5-layer breakouts, cut-ins & multi-shape insets**: `<KomaBreakout>` supports **half-clipped breakouts** (`escapeEdges={['top']}` — head/weapon pierces top border while torso clips cleanly at bottom) and smooth circular SVG `<feMorphology>` dilation `whiteBacking`; `<KomaCutIn>` slices full-width diagonal eye/action strips; `<KomaInset>` supports `rect`, `slant`, `circle`, `diamond`, `hexagon`, and `jagged` silhouettes
- **Spreads & 4 responsive reading modes**: both 2-page `<MangaSpread>` and continuous unified `spread-b5` canvases with realistic binding spine shading, single-page fallback, reading-order-preserving mobile `stack` mode, and smooth zoom/pan `<GuidedReader>` (`useKomaReader`)
- **Hit-Webtoon vertical-scroll engine**: `<WebtoonStrip>`, `<WebtoonBeat>` (S-curve `left`/`right` alignment, `overlap`, angle-synced diagonal cuts, unclipped `breakout` slot, proportional "ma" pacing `none`..`cliffhanger`, inter-panel gradient transitions), `<WebtoonLayer>` (5-depth CSS Scroll-Driven parallax), `<WebtoonBridge>`, `<WebtoonDialogueRail>` (zigzag S-curve bubbles), and `<WebtoonStickyScene>` (pinned `position: sticky` scrollytelling)
- **Tailwind CSS v4, React 19 & Next.js App Router ready**: `@layer manga-layouts` stylesheet wrapping (zero specificity fights with Tailwind utilities), React 19 `ref` passthrough, `"use client"` UI entry, React-free pure TypeScript `./core` subpath, `React.useId()`, and deterministic SSR (`renderToString` tested across every export)
- **Install via npm or `shadcn` registry**: copy source modules directly with `npx shadcn add https://erutobusiness.github.io/react-manga-layouts/r/manga-page.json` (all 7 items verified independently with strict `tsc --noEmit`)
- **3-Tier Automated Visual QA**: Vitest geometric invariant contracts, real headless Chromium DOM/SVG/half-clip/spread/Webtoon audits, and 2× close-up contact sheets

## Component, Hook & Core Catalog

| Category | Exports | Description |
| --- | --- | --- |
| **Page & Panels** | `MangaPage`, `KomaTier`, `KomaSplit`, `KomaFrame` | Recursive diagonal BSP page grid, 11 paper formats (incl. `b4-commercial` & unified `spread-b5`), 9 SVG border styles, `openEdges`, `safeContent`, commercial tombo guides, and `page`/`stack`/`auto` responsiveness |
| **Breakout, Cut-In & Inset** | `KomaBreakout`, `KomaInset`, `KomaCutIn` | Half-clipped & full breakout portals with SVG dilation `whiteBacking`, 6-shape floating inset panels (重ねコマ), and full-width diagonal cut-in strips |
| **Double-Page Spreads** | `MangaSpread` | RTL/LTR 2-page spreads, spine fold shading, layered `bookEdge` fore-edges, automatic `gutter`/`outer` bleed mapping, spread overlays, and responsive switching |
| **Integrated & Guided Reading** | `MangaReader`, `GuidedReader`, `useKomaReader`, `computePanelFocusTransform` | All-in-one reader switching live between 3D page-turn spreads, single page, continuous vertical scroll, and spotlight Guided View, plus live `paperTexture` switching (`magazine`, `tankobon`, `vellum`, `newsprint`, `halftone`) |
| **Templates & Presets** | `MangaTemplate`, `MANGA_PRESETS`, `SPREAD_PRESETS` | 8 commercial Japanese manga templates (including `unifiedSpreadBattle`) plus JSON-driven rendering |
| **Vertical Webtoon** | `WebtoonStrip`, `WebtoonBeat`, `WebtoonLayer`, `WebtoonBridge`, `WebtoonStickyScene`, `WebtoonDialogueRail` | S-curve alignment, zigzag gutter dialogue, angle-synced diagonal cuts, sticky scrollytelling scenes, breakouts, and Baseline 2026 CSS Scroll-Driven Animations |
| **Pure Core (`react-manga-layouts/core`)** | `computePageLayout`, `computeInscribedRect`, `computeBreakoutClipPathPage`, `PAPER_FORMATS`, `generatePanelBorderPaths`, `measureNormalGutter` | Framework-agnostic deterministic polygon engine for custom renderers, SSR, or export pipelines |

## Installation

```bash
npm install react-manga-layouts
```

Import the stylesheet once at your app entry point:

```tsx
import 'react-manga-layouts/style.css';
```

### Copy-Owned Source Installation (`shadcn` Registry)

Install individual layout modules directly into your codebase without adding a package dependency:

```bash
npx shadcn add https://erutobusiness.github.io/react-manga-layouts/r/manga-page.json
npx shadcn add https://erutobusiness.github.io/react-manga-layouts/r/manga-reader.json
npx shadcn add https://erutobusiness.github.io/react-manga-layouts/r/webtoon.json
```

Browse all 7 items at [`/r/registry.json`](https://erutobusiness.github.io/react-manga-layouts/r/registry.json).

### AI Coding Agents (`llms.txt`)

- Concise index: `https://erutobusiness.github.io/react-manga-layouts/llms.txt`
- Complete TypeScript API reference: `https://erutobusiness.github.io/react-manga-layouts/llms-full.txt`

## Quick Start

### 1. Japanese Manga Page (RTL, Diagonal Gutters, Bleed, Breakout & Inset)

```tsx
import 'react-manga-layouts/style.css';
import {
    MangaPage,
    KomaTier,
    KomaSplit,
    KomaFrame,
    KomaBreakout,
    KomaInset,
} from 'react-manga-layouts';

export function ActionScene() {
    return (
        <MangaPage format="b5" readingDirection="rtl" responsive="auto" stackBreakpoint={480}>
            <KomaTier ratio={1.15} slant={-5}>
                <KomaFrame id="p1" bleed={['top', 'start', 'end']} label="Opening">
                    <img src="/sky.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <KomaBreakout layer="breakout" anchor="bottom-left" offset={{ x: 24, y: 20 }} whiteBacking>
                        <img src="/hero-cutout.png" alt="Hero leaping past border" />
                    </KomaBreakout>
                    <KomaBreakout layer="dialogue" anchor="top-right" offset={{ x: -16, y: 16 }}>
                        <span>いくぞ!!</span>
                    </KomaBreakout>
                </KomaFrame>
            </KomaTier>

            <KomaTier ratio={1.2} columns={[1.2, 1]} dividerAngles={[10]}>
                <KomaFrame id="p2">Panel 2 (Right in RTL)</KomaFrame>
                <KomaSplit direction="vertical" ratios={[1, 1]} angles={[-4]}>
                    <KomaFrame id="p3">Panel 3 (Upper Left)</KomaFrame>
                    <KomaFrame id="p4" bleed={['bottom', 'end']}>Panel 4 (Lower Left)</KomaFrame>
                </KomaSplit>
            </KomaTier>

            <KomaInset x={35} y={48} width={28} height={18} angle={-3}>
                Floating reaction panel
            </KomaInset>
        </MangaPage>
    );
}
```

### 2. Vertical-Scroll Webtoon Episode

```tsx
import 'react-manga-layouts/style.css';
import { WebtoonStrip, WebtoonBeat, WebtoonLayer, WebtoonBridge } from 'react-manga-layouts';

export function EpisodeOne() {
    return (
        <WebtoonStrip maxWidth={720} theme="light" progressBar>
            <WebtoonBeat spacing="none" frame="bleed" minHeight={420}>
                <WebtoonLayer depth="bg" parallax={-0.3}>Sky</WebtoonLayer>
                <WebtoonLayer depth="art" parallax={0.1}>Character</WebtoonLayer>
            </WebtoonBeat>

            <WebtoonBridge writingMode="vertical" overlapTop={12}>
                あの日の記憶がよみがえる。
            </WebtoonBridge>

            <WebtoonBeat
                spacing="cliffhanger"
                frame="slanted-top"
                reveal="zoom-in"
                transition={{ from: '#ffffff', to: '#020617', height: 280 }}
            >
                Flashback reveal
            </WebtoonBeat>
        </WebtoonStrip>
    );
}
```

### 3. Data-Driven Preset Template

```tsx
import { MangaTemplate } from 'react-manga-layouts';

<MangaTemplate
    preset="yonkoma"
    panels={{
        ki: <div>起</div>,
        sho: <div>承</div>,
        ten: <div>転</div>,
        ketsu: <div>結</div>,
    }}
/>;
```

## Development

```bash
git clone https://github.com/erutobusiness/react-manga-layouts.git
cd react-manga-layouts
npm ci

npm run storybook         # Local Koma Layout Studio & component playground
npm run format:check      # Prettier formatting check
npm run lint              # ESLint 10 (--max-warnings 0)
npm test                  # Vitest Tier 1 geometry contracts, components & deterministic SSR tests
npm run build             # TypeScript + Vite library build (ESM, CJS, d.ts, ./core, @layer style.css)
npm run generate:registry # Generate shadcn registry JSONs under public/r/
npm run verify:pkg        # Verify exports, @layer CSS, zero coupling & strict tsc on every registry item
npm run typecheck:next    # TypeScript 7 compatibility check
npm run build-storybook   # Static Storybook build (includes llms.txt & /r/*)
npm run qa:visual         # Real-browser SVG, half-clip, spread, MangaReader & Webtoon QA + 2x contact sheets
```

## License

MIT © [erutobusiness](https://github.com/erutobusiness)
