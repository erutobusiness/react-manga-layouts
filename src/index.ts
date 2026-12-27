// Page & Spread Components
export { MangaPage } from './components/MangaPage';
export { MangaSpread } from './components/MangaSpread';
export {
    KomaSplit,
    KomaTier,
    KomaFrame,
    KomaBreakout,
    KomaInset,
    KomaCutIn,
} from './components/KomaSplit';
export { MangaTemplate } from './components/MangaTemplate';

// Guided & Integrated Reading
export { GuidedReader, useKomaReader, computePanelFocusTransform } from './components/GuidedReader';
export { MangaReader } from './components/MangaReader';

// Vertical-Scroll Webtoon Components
export {
    WebtoonStrip,
    WebtoonBeat,
    WebtoonLayer,
    WebtoonBridge,
    WebtoonStickyScene,
    WebtoonDialogueRail,
    WEBTOON_SPACING_PX,
} from './components/Webtoon';

// Pure Geometry Engine & Presets
export {
    computePageLayout,
    mapLogicalEdges,
    computeInscribedRect,
    computeBreakoutClipPathPage,
    pointInConvexPolygon,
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
    InsetShape,
    KomaBreakoutProps,
    KomaInsetProps,
    KomaCutInProps,
} from './components/KomaSplit';
export type { MangaTemplateProps } from './components/MangaTemplate';
export type {
    GuidedReaderProps,
    UseKomaReaderOptions,
    UseKomaReaderResult,
    KomaViewportTransform,
} from './components/GuidedReader';
export type {
    MangaReaderProps,
    MangaReaderPage,
    ReaderViewMode,
    PageTurnStyle,
} from './components/MangaReader';
export type {
    WebtoonStripProps,
    WebtoonTheme,
    WebtoonBeatProps,
    WebtoonBeatAlign,
    WebtoonBeatWidth,
    WebtoonSpacing,
    WebtoonFrameStyle,
    WebtoonReveal,
    WebtoonTransitionSpec,
    WebtoonLayerProps,
    WebtoonLayerDepth,
    WebtoonBridgeProps,
    WebtoonStickySceneProps,
    StickyBackdropMotion,
    WebtoonDialogueRailProps,
    DialogueRailPattern,
} from './components/Webtoon';
export type {
    BleedSpec,
    ComputedPageLayout,
    ComputedPanel,
    DividerRecord,
    EdgeInsets,
    GenerateBorderPathsOptions,
    HalfPlaneSpec,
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
    PaperTexture,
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
