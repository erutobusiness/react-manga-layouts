export interface Point {
    x: number;
    y: number;
}

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface EdgeInsets {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

export interface HalfPlaneSpec {
    anchor: Point;
    normal: Point;
    keepPositive: boolean;
}

export type ReadingDirection = 'rtl' | 'ltr';

export type PaperFormat =
    | 'b5'
    | 'b4-commercial'
    | 'a4'
    | 'a5'
    | 'tankobon'
    | 'shiroku'
    | 'yonkoma'
    | 'square'
    | 'wide'
    | 'spread-b5'
    | 'spread-tankobon';

export type PaperTheme = 'white' | 'dark' | 'cream' | 'transparent';

export type PaperTexture = 'none' | 'magazine' | 'tankobon' | 'vellum' | 'newsprint' | 'halftone';

export type PhysicalEdge = 'top' | 'bottom' | 'left' | 'right';

export type LogicalBleedEdge =
    'top' | 'bottom' | 'start' | 'end' | 'left' | 'right' | 'gutter' | 'outer' | 'all';

export type BleedSpec = boolean | LogicalBleedEdge | readonly LogicalBleedEdge[];

export type PanelBorderStyle =
    'solid' | 'pen' | 'none' | 'double' | 'dashed' | 'rounded' | 'rough' | 'shattered' | 'fade';

export type SplitDirection = 'vertical' | 'horizontal';

export type PageSide = 'single' | 'right' | 'left' | 'spread';

export interface PageMarginObject {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
    /** Margin on the binding spine side when inside a spread */
    gutter?: number;
    /** Margin on the outer fore-edge when inside a spread */
    outer?: number;
}

export type PageMargin = number | PageMarginObject;

export interface PanelNode {
    type: 'panel';
    id: string;
    ratio?: number;
    /** Extend panel flush to the page trim edge(s) and omit outer trim borders. */
    bleed?: BleedSpec;
    /** Omit ink borders on specific edges even without bleeding to page trim (open/frameless edge). */
    openEdges?: BleedSpec;
    borderStyle?: PanelBorderStyle;
    borderWidth?: number;
    borderColor?: string;
    borderRadius?: number;
    background?: string;
    paperTheme?: PaperTheme;
    label?: string;
}

export interface SplitNode {
    type: 'split';
    id?: string;
    direction: SplitDirection;
    ratio?: number;
    ratios?: readonly number[];
    /**
     * Slant angles in degrees for each internal divider (`children.length - 1`).
     * Automatically dampened if an angle would collapse a panel or cause overlap.
     */
    angles?: readonly number[];
    /** Override gutter between children in reference units (default: rowGutter or columnGutter). */
    gutter?: number;
    children: readonly LayoutNode[];
}

export type LayoutNode = PanelNode | SplitNode;

export interface PageLayoutOptions {
    /** Standard Japanese manga / print paper aspect preset. @default 'b5' */
    format?: PaperFormat;
    /** Explicit width / height aspect ratio number or `'w / h'` string (overrides `format`). */
    aspectRatio?: number | string;
    /** Reference width in isotropic coordinate units. @default 600 (or 1200 for unified spread formats) */
    referenceWidth?: number;
    /** Logical reading direction (`rtl` for Japanese manga, `ltr` for Western comics). @default 'rtl' */
    readingDirection?: ReadingDirection;
    /** Position inside a 2-page spread for resolving `gutter` / `outer` margins and bleeds. @default 'single' */
    pageSide?: PageSide;
    /** Vertical gap between horizontal tiers (wider in Japanese manga to guide Z-flow). @default 18 */
    rowGutter?: number;
    /** Horizontal gap between panels in the same tier (narrower than rowGutter). @default 8 */
    columnGutter?: number;
    /** Outer page margin around the live panel frame. @default 20 */
    margin?: PageMargin;
    /** Default panel ink border thickness in reference units / px. @default 3 */
    borderWidth?: number;
    /** Default panel ink border color. @default '#111111' */
    borderColor?: string;
    /** Maximum allowed divider slant angle in degrees. @default 26 */
    maxAngle?: number;
}

export interface DividerRecord {
    id: string;
    direction: SplitDirection;
    requestedAngleDeg: number;
    angleDeg: number;
    expectedGutter: number;
    anchor: Point;
    normal: Point;
    beforePanelIds: readonly string[];
    afterPanelIds: readonly string[];
}

export interface ComputedPanel {
    id: string;
    readingOrder: number;
    polygon: readonly Point[];
    bounds: Rect;
    boundsPercent: Rect;
    centroid: Point;
    /** Largest axis-aligned safe content rectangle strictly inside the panel polygon (page units). */
    safeRect: Rect;
    /** Safe padding insets (0..50%) relative to `bounds` so content never gets clipped by slanted corners. */
    safePaddingPercent: EdgeInsets;
    /** Safe interior top-right anchor point (page %) guaranteed inside even slanted panels. */
    badgeAnchorPercent: Point;
    area: number;
    clipPathLocal: string;
    clipPathPage: string;
    bleedEdges: readonly PhysicalEdge[];
    openEdges: readonly PhysicalEdge[];
    /** Exact clipping planes that formed this panel (used for half-clipped breakouts). */
    clippingPlanes: readonly HalfPlaneSpec[];
    borderStyle: PanelBorderStyle;
    borderWidth: number;
    borderColor: string;
    borderRadius: number;
    background?: string;
    paperTheme?: PaperTheme;
    label?: string;
    borderPaths: readonly string[];
}

export interface ComputedPageLayout {
    width: number;
    height: number;
    aspectRatio: number;
    readingDirection: ReadingDirection;
    pageSide: PageSide;
    liveArea: Rect;
    /** Safe binding spine zone in page coordinates when rendering a unified double-page spread. */
    spineZone?: Rect;
    rowGutter: number;
    columnGutter: number;
    panels: readonly ComputedPanel[];
    dividers: readonly DividerRecord[];
}
