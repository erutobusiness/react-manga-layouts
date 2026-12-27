# Visual QA Rubric & Harness Specification

`react-manga-layouts` enforces layout geometry, reading order, and visual craft through a 3-tier verification gate before release.

## Tier 1: Quantitative Geometry & Reading-Order Contracts (`visual-qa/contracts.json`)

Verified in Vitest (`src/core/layoutEngine.test.ts`):

| Dimension | Contract | Defect Prevented |
|---|---|---|
| **Normal-offset diagonal gutter** | Perpendicular gap between adjacent panels along every divider matches `expectedGutter` within `<= 0.5px` | Warped or narrowing diagonal gutters under skewed splits |
| **Equal-ratio fairness** | Equal split ratios produce equal slice spans within `<= 0.05px` after gutter deduction | Middle panel shrinking narrower than outer panels |
| **Convexity & non-intersection** | Every computed panel polygon is strictly convex, non-self-intersecting, and `area >= 40` even under extreme or NaN angles | Collapsed triangles or crossed X-shaped panels |
| **RTL / LTR reading order** | DOM array order always equals `readingOrder = 1..N`; RTL horizontal centroids descend right-to-left while LTR ascend left-to-right | Broken Japanese reading flow or flipped mobile stacking |
| **Full-bleed trim reach** | Active bleed edges extend flush to `0`, `width`, or `height` (`<= 0.5px`) and omit outer trim ink lines | Unintended gaps at trim lines or boxed-in bleed edges |
| **Spread gutter/outer mapping** | `bleed="gutter"` reaches left edge on right page and right edge on left page; unified `spread-b5` computes `spineZone` and spine-crossing panels | Misaligned spine bleeds in double-page spreads |
| **Inscribed safe content rect** | All 4 corners of `safeRect` lie strictly inside the parent slanted polygon (`pointInConvexPolygon`) | Text clipped by acute diagonal panel corners |
| **Half-clipped breakout planes** | `computeBreakoutClipPathPage` opens only requested `escapeEdges` while clipping remaining borders along panel slant | Characters leaking past bottom/side frames |
| **Deterministic borders (9 styles)** | `solid`, `pen` (corner overshoot), `none`, `double`, `dashed`, `rounded`, `rough`, `shattered`, `fade`, and `openEdges` generate reproducible SSR-safe SVG paths | Hydration mismatches or missing inner double strokes |

## Tier 2: Real-Browser DOM, SVG, Responsive & Scroll Audit (`npm run qa:visual`)

Executed against the built `storybook-static` bundle in real headless Chromium (`scripts/visual-qa.mjs`):

1. **Runtime health**: 0 console errors, 0 uncaught page errors, 0 failed network requests (`HTTP >= 400`).
2. **SVG border `getBBox()` containment**: Verifies every `[data-manga-layer="border"]` `<svg>` has rendered paths inside its `viewBox` with zero unexpected clipping.
3. **Desktop RTL vs Mobile Stack Reading Order**:
   - On desktop (1280px), RTL sibling panels sit right-to-left while DOM order remains `1..N`.
   - On mobile (375px) `stack` mode, panels stack vertically in strict ascending `top` coordinate order matching DOM `data-reading-order` (`1..N`) with zero overlap.
4. **Breakout layer protrusion check**: Verifies `<KomaBreakout>` elements render inside `[data-manga-layer="breakout"]` or `[data-manga-layer="overlay"]` outside the clipped panel box and actually protrude past the parent panel rect without clipping.
5. **Inset panel visibility check**: Verifies `<KomaInset>` renders above the border layer with positive bounding dimensions.
6. **Guided Reader navigation check**: Clicks Next/Prev controls and verifies active panel index updates and viewport transform shifts cleanly.
7. **Webtoon vertical scroll & pacing check**: Verifies beat vertical gaps follow monotonic pacing (`tight < normal < pause < scene < cliffhanger`) and gradient transitions render non-zero height.
8. **2× Zoom Close-Up Contact Sheets**: Exports high-resolution contact sheets under `qa-artifacts/` (`contact-sheet-pages.png`, `contact-sheet-details.png`, `contact-sheet-webtoon.png`) for visual inspection.

## Tier 3: Close-Up Visual Inspection

Before releasing layout changes, inspect the generated contact sheets in `qa-artifacts/`:

- [ ] Diagonal gutters stay parallel and visually crisp at all angles with zero white hairlines between panel art and SVG ink border.
- [ ] Full-bleed panels reach the paper edge cleanly without stray outer trim borders.
- [ ] Breakout elements cross panel borders cleanly and `whiteBacking` masks intersecting ink strokes cleanly.
- [ ] Double-page spreads align right-to-left with natural spine shading and clean spread-spanning overlays.
- [ ] Mobile stacked views preserve logical Japanese reading order with clean readable framing.
- [ ] Webtoon beats display clear pacing rhythm, smooth color transitions, and bridge text legibility.
