// Page & Spread Components
export { MangaPage } from './components/MangaPage';
export { MangaSpread } from './components/MangaSpread';
export { KomaSplit, KomaTier, KomaFrame, KomaBreakout, KomaInset } from './components/KomaSplit';
export { MangaTemplate } from './components/MangaTemplate';

// Guided Reading
export { GuidedReader, useKomaReader, computePanelFocusTransform } from './components/GuidedReader';

// Vertical-Scroll Webtoon Components
export {
    WebtoonStrip,
    WebtoonBeat,
    WebtoonLayer,
    WebtoonBridge,
    WEBTOON_SPACING_PX,
} from './components/Webtoon';

// Pure Geometry Engine & Presets
export {
    computePageLayout,
    PAPER_FORMATS,
    parseAspectRatio,
    resolvePageMargin,
    MANGA_PRESETS,
    SPREAD_PRESETS,
    insetPolygon,
    isConvexPolygon,
    isSelfIntersecting,
    measureNormalGutter,
    generatePanelBorderPaths,
} from './core';

// Component & Hook Types
export type { MangaPageProps, MangaPageResponsiveMode } from './components/MangaPage';
export type {
    MangaSpreadProps,
    SinglePageBehavior,
    SpreadResponsiveMode,
} from './components/MangaSpread';
export type {
    KomaSplitProps,
    KomaTierProps,
    KomaFrameProps,
    BreakoutAnchor,
    KomaBreakoutProps,
    KomaInsetProps,
} from './components/KomaSplit';
export type { MangaTemplateProps } from './components/MangaTemplate';
export type {
    GuidedReaderProps,
    UseKomaReaderOptions,
    UseKomaReaderResult,
    KomaViewportTransform,
} from './components/GuidedReader';
export type {
    WebtoonStripProps,
    WebtoonTheme,
    WebtoonBeatProps,
    WebtoonSpacing,
    WebtoonFrameStyle,
    WebtoonReveal,
    WebtoonTransitionSpec,
    WebtoonLayerProps,
    WebtoonLayerDepth,
    WebtoonBridgeProps,
} from './components/Webtoon';
export type {
    BleedSpec,
    ComputedPageLayout,
    ComputedPanel,
    DividerRecord,
    GenerateBorderPathsOptions,
    LayoutNode,
    LogicalBleedEdge,
    MangaLayoutPreset,
    MangaPresetName,
    PageLayoutOptions,
    PageMargin,
    PageMarginObject,
    PageSide,
    PanelBorderStyle,
    PanelNode,
    PaperFormat,
    PaperFormatSpec,
    PaperTheme,
    PhysicalEdge,
    Point,
    ReadingDirection,
    Rect,
    ResolvedMargin,
    SplitDirection,
    SplitNode,
    SpreadPreset,
} from './core';
