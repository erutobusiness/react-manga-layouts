# AI Agent Guidelines

This document defines the conventions for contributors and AI agents working on `react-manga-layouts`.

## Scope & Role Separation
- `react-manga-layouts` owns **panel geometry, gutters, reading order, full-bleed rules, spreads, breakout/inset layers, guided reading, and vertical-scroll Webtoon composition**.
- Visual effects (speech bubbles, speed lines, manpu, onomatopoeia, screentones, transitions) live in the sibling package `react-manga-effects`. Keep zero runtime dependency between the two packages; integrate through DOM composition, `data-manga-layer` attributes, and CSS custom properties (`--manga-*`).

## Architecture & Styling Conventions
- **Pure Geometry Core (`src/core/`)**: All polygon math, BSP splitting, normal-offset diagonal gutters, bleed expansion, and SVG path generation must remain React-free and deterministic (no `Math.random()`). Exposed via `react-manga-layouts/core`.
- **Flat Named Exports**: Export components, hooks, core utilities, presets, and TypeScript types from `src/index.ts`.
- **Hybrid Styling**:
  - Static layout, responsive rules, CSS Scroll-Driven Animations (`@supports (animation-timeline: view())`), and `prefers-reduced-motion` rules go in CSS Modules (`*.module.css`).
  - Dynamic coordinates, gutters, ratios, and custom properties go through minimal inline `style`.
  - Ship all styles in `dist/style.css` (`import 'react-manga-layouts/style.css'`).
- **DOM Reading Order & SSR Safety**:
  - Keep DOM child order equal to logical reading order (`1..N`) regardless of `readingDirection="rtl" | "ltr"`.
  - Use `React.useId()` for SVG IDs and guard all browser APIs (`ResizeObserver`, `window`, `document`) for SSR and jsdom tests.

## Verification Checklist
Before committing changes, verify all checks pass locally:
1. `npm run format:check`
2. `npm run lint`
3. `npm test`
4. `npm run build`
5. `npm run generate:registry`
6. `npm run verify:pkg`
7. `npm run typecheck:next`
8. `npm run build-storybook`
9. `npm run qa:visual`

## Release & Versioning
- Follow Semantic Versioning and Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Keep `README.md`, `CHANGELOG.md`, `public/llms.txt`, `public/llms-full.txt`, and Storybook stories synchronized with API changes.
