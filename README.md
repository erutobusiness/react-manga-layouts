# react-manga-layouts

> Zero-dependency React layout engine for Japanese manga panel grids, slanted uniform gutters, full-bleed double-page spreads, 5-layer breakouts, Guided View, and vertical-scroll Webtoons.

[![license](https://img.shields.io/badge/license-MIT-blue)](https://github.com/erutobusiness/react-manga-layouts/blob/main/LICENSE)
[![CI](https://github.com/erutobusiness/react-manga-layouts/actions/workflows/ci.yml/badge.svg)](https://github.com/erutobusiness/react-manga-layouts/actions/workflows/ci.yml)
[![Storybook](https://img.shields.io/badge/Storybook-Live%20Demo-ff4785?logo=storybook&logoColor=white)](https://erutobusiness.github.io/react-manga-layouts/)

**Live Interactive Demo (Storybook):** https://erutobusiness.github.io/react-manga-layouts/  
**LLM Documentation:** [`llms.txt`](./public/llms.txt) · [`llms-full.txt`](./public/llms-full.txt)

## Companion Library Architecture

- **`react-manga-layouts`** (this package): panel geometry, slanted equal-width gutters, RTL/LTR reading order, full-bleed trim extensions, double-page spreads, breakout & inset layers, Guided View, and Webtoon vertical scrolling.
- **[`react-manga-effects`](https://github.com/erutobusiness/react-manga-effects)**: decorative visual effects (speech bubbles, concentration & speed lines, manpu emotion marks, onomatopoeia, screen tones, and scene transitions).

Both packages have **zero runtime dependencies** on each other and combine cleanly through DOM composition, `data-manga-layer` attributes, and `--manga-*` CSS custom properties.

## Highlights

- **Zero runtime dependencies** (React 17 / 18 / 19 peer dependency only; plus a React-free `react-manga-layouts/core` geometry entry)
- **Authentic Japanese manga grammar**: right-to-left (`rtl`) reading order with strict DOM-order alignment (safe for screen readers, keyboard focus, and mobile stacking), wider tier gutters than column gutters (`rowGutter: 18` / `columnGutter: 8` defaults), recursive BSP irregular splits, and exact normal-offset slanted gutters
- **Five-layer stacking model**: `paper` -> clipped `art` -> synchronized SVG `border` (6 ink styles, automatic bleed-edge omission) -> `breakout` portal (with CLIP STUDIO PAINT-style `whiteBacking` border masking) -> `overlay` (dialogue & floating `<KomaInset>` inset panels)
- **Page spreads & 4 responsive reading modes**: desktop double-page `<MangaSpread>` with center spine shadow and automatic `bleed="gutter"` resolution, single-page paged/scroll fallback, mobile `stack` mode preserving reading order, and smooth zoom/pan `<GuidedReader>` (`useKomaReader`)
- **Vertical-scroll Webtoon engine**: `<WebtoonStrip>`, `<WebtoonBeat>`, `<WebtoonLayer>`, and `<WebtoonBridge>` with proportional "ma" pacing presets (`tight` to `cliffhanger`), inter-panel color gradient transitions, vertical gutter monologues, and Baseline 2026 CSS Scroll-Driven Animations (`animation-timeline: view()` / `scroll()`) with automatic `prefers-reduced-motion` fallback
- **SSR & Next.js App Router ready**: `"use client"` UI entry, React-free pure TypeScript `./core` subpath, `React.useId()`, and guarded browser APIs
- **3-Tier Automated Visual QA**: Vitest geometric invariant contracts, real headless Chromium DOM/SVG/mobile-stack/Webtoon audits, and 2× close-up contact sheets

## Component, Hook & Core Catalog

| Category | Exports | Description |
| --- | --- | --- |
| **Page & Panels** | `MangaPage`, `KomaTier`, `KomaSplit`, `KomaFrame` | Recursive diagonal BSP page grid, 8 paper format presets (`b5`, `a4`, `tankobon`, `yonkoma`, etc.), 6 SVG border styles (`solid`, `none`, `double`, `dashed`, `rounded`, `rough`), logical `bleed` edges, and `page`/`stack`/`auto` responsiveness |
| **Breakout & Inset Layers** | `KomaBreakout`, `KomaInset` | Portal characters/weapons out of panel `clip-path` with optional `whiteBacking` ink masking, place dialogue on the topmost layer, and float inset panels (重ねコマ) with crisp paper halos |
| **Double-Page Spreads** | `MangaSpread` | RTL/LTR 2-page spreads, center spine shadow, automatic `gutter`/`outer` bleed mapping, spread-spanning overlays, and `spread`/`single`/`stack`/`auto` responsive switching |
| **Guided Reading** | `GuidedReader`, `useKomaReader`, `computePanelFocusTransform` | Smooth zoom-and-pan panel-by-panel reading with spotlight dimming and RTL/LTR keyboard controls |
| **Templates & Presets** | `MangaTemplate`, `MANGA_PRESETS`, `SPREAD_PRESETS` | 7 ready-to-use Japanese manga templates (`yonkoma`, `classicThreeTier`, `actionDiagonal`, `dramaticClimax`, `nestedIrregular`, `flashbackNoir`, `shojoOpen`) plus JSON-driven rendering |
| **Vertical Webtoon** | `WebtoonStrip`, `WebtoonBeat`, `WebtoonLayer`, `WebtoonBridge` | Vertical rhythm spacing (`none`..`cliffhanger`), slanted/bleed frames, inter-panel gradient transitions, 5-depth Scroll-Driven parallax layers, and gutter-spanning vertical/horizontal bridges |
| **Pure Geometry Core (`react-manga-layouts/core`)** | `computePageLayout`, `PAPER_FORMATS`, `generatePanelBorderPaths`, `insetPolygon`, `measureNormalGutter` | Framework-agnostic deterministic polygon engine for custom renderers, SSR, or export pipelines |

## Installation

```bash
npm install react-manga-layouts
```

Import the stylesheet once at your app entry point:

```tsx
import 'react-manga-layouts/style.css';
```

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

npm run storybook       # Local Koma Layout Studio & component playground
npm run format:check    # Prettier formatting check
npm run lint            # ESLint 10 (--max-warnings 0)
npm test                # Vitest Tier 1 geometry contracts & component tests
npm run build           # TypeScript + Vite library build (ESM, CJS, d.ts, ./core, style.css)
npm run typecheck:next  # TypeScript 7 compatibility check
npm run build-storybook # Static Storybook build (includes public/llms.txt)
npm run qa:visual       # Real-browser SVG, RTL, mobile stack, breakout & Webtoon QA + 2x contact sheets
```

## License

MIT © [erutobusiness](https://github.com/erutobusiness)
