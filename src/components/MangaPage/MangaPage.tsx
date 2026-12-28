import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
    computePageLayout,
    insetPolygon,
    type ComputedPageLayout,
    type LayoutNode,
    type PageLayoutOptions,
    type PageMargin,
    type PageSide,
    type PanelNode,
    type PaperFormat,
    type PaperTexture,
    type PaperTheme,
    type ReadingDirection,
    type SplitNode,
} from '../../core';
import {
    MangaPageProvider,
    PanelContext,
    useSpreadContext,
    useSpreadPageSide,
    type ResponsivePageMode,
} from '../../context/MangaLayoutContext';
import {
    KomaCutIn,
    KomaFrame,
    KomaInset,
    KomaSplit,
    KomaTier,
    type KomaFrameProps,
    type KomaSplitProps,
    type KomaTierProps,
} from '../KomaSplit';
import { mergeRefs, sanitizePositive } from '../../utils/validation';
import styles from './MangaPage.module.css';

export type MangaPageResponsiveMode = 'page' | 'stack' | 'auto';

export interface MangaPageProps {
    /** Standard manga paper format preset (`b5`, `b4-commercial`, `tankobon`, `spread-b5`, `yonkoma`, etc.). @default 'b5' */
    format?: PaperFormat;
    /** Explicit width / height ratio (number or `'182 / 257'` string). Overrides `format`. */
    aspectRatio?: number | string;
    /** Reference width in isotropic layout units. */
    referenceWidth?: number;
    /** Logical reading direction (`rtl` for Japanese manga, `ltr` for Western comics). @default 'rtl' */
    readingDirection?: ReadingDirection;
    /** Side inside a double-page spread (auto-detected when inside `<MangaSpread>`). */
    pageSide?: PageSide;
    /** Vertical gap between tiers (wider by default for Japanese manga Z-flow). @default 18 */
    rowGutter?: number;
    /** Horizontal gap between panels in the same tier. @default 8 */
    columnGutter?: number;
    /** Outer page margin around the live panel grid. */
    margin?: PageMargin;
    /** Default panel ink border width. @default 3 */
    borderWidth?: number;
    /** Default panel ink border color. @default '#111111' */
    borderColor?: string;
    /** Maximum divider slant angle in degrees. @default 26 */
    maxAngle?: number;
    /** Paper surface theme (`white`, `dark` for flashbacks, `cream`, or `transparent`). @default 'white' */
    paperTheme?: PaperTheme;
    /**
     * Tactile print paper texture overlaid seamlessly across paper, art, and ink borders:
     * `'none' | 'magazine' | 'tankobon' | 'vellum' | 'newsprint' | 'halftone'`.
     * @default 'none'
     */
    paperTexture?: PaperTexture;
    /** Custom paper background color (overrides `paperTheme` and `paperTexture` tint). */
    paperColor?: string;
    /** Optional full-page background element rendered on the `paper` layer beneath all panels. */
    background?: React.ReactNode;
    /**
     * Renders realistic binding spine shading across the center of unified double-page spread formats
     * (`spread-b5` / `spread-tankobon`).
     * @default false
     */
    spineShadow?: boolean;
    /**
     * Renders layered physical book fore-edges (小口のページ束厚み影) along outer page sides.
     * @default false
     */
    bookEdge?: boolean;
    /**
     * Overlays commercial Japanese manga manuscript guides (内枠 live frame, corner/center tombo
     * registration marks, and center spine safety band on unified spreads) in faint cyan ink.
     * @default false
     */
    showManuscriptGuides?: boolean;
    /**
     * Responsive display mode:
     * - `'page'`: preserves full manga page geometry
     * - `'stack'`: stacks panels vertically in logical reading order (`1..N`)
     * - `'auto'`: switches to `'stack'` automatically when container width <= `stackBreakpoint`
     * @default 'page'
     */
    responsive?: MangaPageResponsiveMode;
    /** Container width threshold in pixels for `responsive="auto"` to switch to vertical stack. @default 480 */
    stackBreakpoint?: number;
    /** Gap between stacked panels in pixels when in `'stack'` mode. @default 14 */
    stackGap?: number;
    /** Optional data-driven layout tree (alternative to declarative `<KomaTier>` / `<KomaSplit>` / `<KomaFrame>`). */
    layout?: LayoutNode;
    /** Slot content keyed by panel `id` when using the `layout` prop. */
    panels?: Readonly<Record<string, React.ReactNode>>;
    /** Displays unclipped circular reading-order badges (`1..N`) inside each panel. @default false */
    showReadingOrderBadges?: boolean;
    /** Optional callback fired whenever the computed page geometry changes. */
    onLayoutComputed?: (computed: ComputedPageLayout) => void;
    /** Accessible page label. */
    ariaLabel?: string;
    className?: string;
    style?: React.CSSProperties;
    /** Optional React 19 ref forwarded to the root page container. */
    ref?: React.Ref<HTMLDivElement>;
    children?: React.ReactNode;
}

interface ParsedPanelMeta {
    content: React.ReactNode;
    safeContent?: boolean;
    className?: string;
    style?: React.CSSProperties;
}

interface ParseResult {
    rootNode: LayoutNode | null;
    panelMeta: Map<string, ParsedPanelMeta>;
    floatingElements: React.ReactNode[];
}

const PAPER_THEME_COLORS: Record<PaperTheme, string> = {
    white: '#ffffff',
    dark: '#090c14',
    cream: '#f8f4e8',
    transparent: 'transparent',
};

const TEXTURE_DEFAULT_TINTS: Record<Exclude<PaperTexture, 'none'>, string | null> = {
    magazine: '#f3efe3',
    tankobon: '#f9f5ea',
    vellum: '#fcfbf7',
    newsprint: '#ede4cf',
    halftone: null,
};

const TEXTURE_NOISE_CONFIG: Record<
    'magazine' | 'tankobon' | 'vellum' | 'newsprint',
    { freq: string; octaves: number; opacity: number; contrast: number }
> = {
    magazine: { freq: '0.82', octaves: 3, opacity: 0.16, contrast: 1.4 },
    tankobon: { freq: '1.15', octaves: 3, opacity: 0.09, contrast: 1.2 },
    vellum: { freq: '1.45', octaves: 2, opacity: 0.07, contrast: 1.1 },
    newsprint: { freq: '0.62', octaves: 4, opacity: 0.24, contrast: 1.65 },
};

function flattenReactChildren(children: React.ReactNode): React.ReactElement[] {
    const result: React.ReactElement[] = [];
    React.Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;
        if (child.type === React.Fragment) {
            const fragProps = child.props as { children?: React.ReactNode };
            result.push(...flattenReactChildren(fragProps.children));
        } else {
            result.push(child);
        }
    });
    return result;
}

function parseDeclarativeChildren(children: React.ReactNode): ParseResult {
    const panelMeta = new Map<string, ParsedPanelMeta>();
    const floatingElements: React.ReactNode[] = [];
    let autoId = 0;

    const parseElement = (el: React.ReactElement): LayoutNode | null => {
        if (el.type === KomaInset || el.type === KomaCutIn) {
            floatingElements.push(el);
            return null;
        }

        if (el.type === KomaFrame) {
            const props = el.props as KomaFrameProps;
            const id = props.id ?? `koma-${++autoId}`;
            panelMeta.set(id, {
                content: props.children,
                safeContent: props.safeContent,
                className: props.className,
                style: props.style,
            });
            const node: PanelNode = {
                type: 'panel',
                id,
                ratio: props.ratio,
                bleed: props.bleed,
                openEdges: props.openEdges,
                borderStyle: props.borderStyle,
                borderWidth: props.borderWidth,
                borderColor: props.borderColor,
                borderRadius: props.borderRadius,
                background: props.background,
                paperTheme: props.paperTheme,
                label: props.label,
            };
            return node;
        }

        if (el.type === KomaTier) {
            const props = el.props as KomaTierProps;
            const kids = flattenReactChildren(props.children);
            const parsedKids: LayoutNode[] = [];
            for (const kid of kids) {
                const parsed = parseElement(kid);
                if (parsed) parsedKids.push(parsed);
            }
            if (parsedKids.length === 0) return null;
            if (parsedKids.length === 1) {
                const single = parsedKids[0];
                return {
                    ...single,
                    ratio: props.ratio ?? single.ratio,
                };
            }
            const splitNode: SplitNode = {
                type: 'split',
                id: props.id,
                direction: 'horizontal',
                ratio: props.ratio,
                ratios: props.columns,
                angles: props.dividerAngles,
                gutter: props.gutter,
                children: parsedKids,
            };
            return splitNode;
        }

        if (el.type === KomaSplit) {
            const props = el.props as KomaSplitProps;
            const kids = flattenReactChildren(props.children);
            const parsedKids: LayoutNode[] = [];
            for (const kid of kids) {
                const parsed = parseElement(kid);
                if (parsed) parsedKids.push(parsed);
            }
            if (parsedKids.length === 0) return null;
            const splitNode: SplitNode = {
                type: 'split',
                id: props.id,
                direction: props.direction,
                ratio: props.ratio,
                ratios: props.ratios,
                angles: props.angles,
                gutter: props.gutter,
                children: parsedKids,
            };
            return splitNode;
        }

        floatingElements.push(el);
        return null;
    };

    const topElements = flattenReactChildren(children);
    const rootChildren: LayoutNode[] = [];
    const tierSlants: number[] = [];

    for (const el of topElements) {
        const parsed = parseElement(el);
        if (parsed) {
            rootChildren.push(parsed);
            if (el.type === KomaTier) {
                const tierProps = el.props as KomaTierProps;
                tierSlants.push(tierProps.slant ?? 0);
            } else {
                tierSlants.push(0);
            }
        }
    }

    if (rootChildren.length === 0) {
        return { rootNode: null, panelMeta, floatingElements };
    }
    if (rootChildren.length === 1) {
        return { rootNode: rootChildren[0], panelMeta, floatingElements };
    }

    const angles = tierSlants.slice(0, rootChildren.length - 1);
    const rootNode: SplitNode = {
        type: 'split',
        id: 'root-tiers',
        direction: 'vertical',
        angles: angles.some((a) => a !== 0) ? angles : undefined,
        children: rootChildren,
    };

    return { rootNode, panelMeta, floatingElements };
}

function getStackBorderCss(
    borderStyle: ComputedPageLayout['panels'][number]['borderStyle'],
    borderWidth: number,
    borderColor: string,
    borderRadius: number,
): React.CSSProperties {
    if (borderStyle === 'none' || borderStyle === 'fade' || borderWidth <= 0) {
        return { border: 'none' };
    }
    return {
        borderStyle:
            borderStyle === 'double' ? 'double' : borderStyle === 'dashed' ? 'dashed' : 'solid',
        borderWidth: borderStyle === 'double' ? Math.max(4, borderWidth * 2) : borderWidth,
        borderColor,
        borderRadius: borderStyle === 'rounded' ? borderRadius || 12 : 0,
    };
}

export const MangaPage: React.FC<MangaPageProps> = ({
    format = 'b5',
    aspectRatio,
    referenceWidth,
    readingDirection,
    pageSide,
    rowGutter,
    columnGutter,
    margin,
    borderWidth = 3,
    borderColor,
    maxAngle = 26,
    paperTheme = 'white',
    paperTexture = 'none',
    paperColor,
    background,
    spineShadow = false,
    bookEdge = false,
    showManuscriptGuides = false,
    responsive = 'page',
    stackBreakpoint = 480,
    stackGap = 14,
    layout: layoutProp,
    panels: panelSlots,
    showReadingOrderBadges = false,
    onLayoutComputed,
    ariaLabel = 'Manga page',
    className = '',
    style,
    ref,
    children,
}) => {
    const spreadCtx = useSpreadContext();
    const spreadSide = useSpreadPageSide();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
    const [breakoutHost, setBreakoutHost] = useState<HTMLDivElement | null>(null);
    const [overlayHost, setOverlayHost] = useState<HTMLDivElement | null>(null);
    const rawUid = useId();
    const pageUid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

    const setBreakoutRef = useCallback((node: HTMLDivElement | null) => {
        setBreakoutHost(node);
    }, []);
    const setOverlayRef = useCallback((node: HTMLDivElement | null) => {
        setOverlayHost(node);
    }, []);

    const effectiveDirection: ReadingDirection =
        readingDirection ?? spreadCtx?.readingDirection ?? 'rtl';
    const effectiveSide: PageSide | undefined = pageSide ?? spreadSide ?? undefined;
    const textureTint =
        paperTexture !== 'none' && paperTheme === 'white'
            ? TEXTURE_DEFAULT_TINTS[paperTexture]
            : null;
    const effectivePaperColor = paperColor ?? textureTint ?? PAPER_THEME_COLORS[paperTheme];
    const effectiveBorderColor = borderColor ?? (paperTheme === 'dark' ? '#f8fafc' : '#111111');

    const safeBreakpoint = sanitizePositive(stackBreakpoint, 160, 480);

    useEffect(() => {
        const el = containerRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;

        const update = (width: number) => {
            if (width > 0) setMeasuredWidth(width);
        };
        update(el.getBoundingClientRect().width);

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                update(entry.contentRect.width);
            }
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const resolvedMode: ResponsivePageMode = useMemo(() => {
        if (spreadCtx?.forcedMode) return spreadCtx.forcedMode;
        if (responsive === 'stack') return 'stack';
        if (responsive === 'auto' && measuredWidth !== null && measuredWidth <= safeBreakpoint) {
            return 'stack';
        }
        return 'page';
    }, [spreadCtx?.forcedMode, responsive, measuredWidth, safeBreakpoint]);

    const parsed = useMemo(() => parseDeclarativeChildren(children), [children]);
    const effectiveRoot: LayoutNode = useMemo(() => {
        if (layoutProp) return layoutProp;
        if (parsed.rootNode) return parsed.rootNode;
        return { type: 'panel', id: 'empty-panel' };
    }, [layoutProp, parsed.rootNode]);

    const layoutOptions: PageLayoutOptions = useMemo(
        () => ({
            format,
            aspectRatio,
            referenceWidth,
            readingDirection: effectiveDirection,
            pageSide: effectiveSide,
            rowGutter,
            columnGutter,
            margin,
            borderWidth,
            borderColor: effectiveBorderColor,
            maxAngle,
        }),
        [
            format,
            aspectRatio,
            referenceWidth,
            effectiveDirection,
            effectiveSide,
            rowGutter,
            columnGutter,
            margin,
            borderWidth,
            effectiveBorderColor,
            maxAngle,
        ],
    );

    const computed = useMemo(
        () => computePageLayout(effectiveRoot, layoutOptions),
        [effectiveRoot, layoutOptions],
    );

    useEffect(() => {
        onLayoutComputed?.(computed);
    }, [computed, onLayoutComputed]);

    const pageScale = useMemo(() => {
        if (measuredWidth === null || measuredWidth <= 0 || computed.width <= 0) return 1;
        return Number((measuredWidth / computed.width).toFixed(4));
    }, [measuredWidth, computed.width]);

    const contextValue = useMemo(
        () => ({
            layout: computed,
            mode: resolvedMode,
            pageScale,
            paperTheme,
            paperColor: effectivePaperColor,
            inkColor: effectiveBorderColor,
            breakoutHost,
            overlayHost,
        }),
        [
            computed,
            resolvedMode,
            pageScale,
            paperTheme,
            effectivePaperColor,
            effectiveBorderColor,
            breakoutHost,
            overlayHost,
        ],
    );

    const fadePanels = useMemo(
        () => computed.panels.filter((p) => p.borderStyle === 'fade'),
        [computed.panels],
    );

    const cssVars: React.CSSProperties & Record<`--${string}`, string | number> = {
        '--manga-paper': effectivePaperColor,
        '--manga-ink': effectiveBorderColor,
        '--manga-border-width': `${borderWidth}px`,
        '--manga-page-width': computed.width,
        '--manga-page-height': computed.height,
        '--koma-page-scale': pageScale,
        '--manga-stack-gap': `${stackGap}px`,
        ...(resolvedMode === 'page'
            ? { aspectRatio: `${computed.width} / ${computed.height}` }
            : {}),
        ...style,
    };

    const showUnifiedSpine = resolvedMode === 'page' && spineShadow && Boolean(computed.spineZone);

    const mergedPageRef = useMemo(() => mergeRefs(containerRef, ref), [ref]);

    return (
        <MangaPageProvider value={contextValue}>
            <div
                ref={mergedPageRef}
                role="region"
                aria-label={ariaLabel}
                data-manga-page="true"
                data-manga-mode={resolvedMode}
                data-reading-direction={effectiveDirection}
                data-page-side={computed.pageSide}
                data-paper-theme={paperTheme}
                data-paper-texture={paperTexture}
                data-book-edge={bookEdge ? 'true' : 'false'}
                className={[
                    styles.page,
                    resolvedMode === 'stack' ? styles.pageStacked : styles.pageCanvas,
                    bookEdge && resolvedMode === 'page' ? styles.bookEdge : '',
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
                style={cssVars}
            >
                {/* Shared SVG mask definitions for `borderStyle="fade"` soft-edge flashback panels */}
                {resolvedMode === 'page' && fadePanels.length > 0 && (
                    <svg
                        width="0"
                        height="0"
                        aria-hidden="true"
                        focusable="false"
                        style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
                    >
                        <defs>
                            <filter
                                id={`${pageUid}-fade-blur`}
                                x="-20%"
                                y="-20%"
                                width="140%"
                                height="140%"
                            >
                                <feGaussianBlur stdDeviation="0.045" />
                            </filter>
                            {fadePanels.map((panel) => {
                                const inset = insetPolygon(
                                    panel.polygon,
                                    Math.min(
                                        18,
                                        Math.min(panel.bounds.width, panel.bounds.height) * 0.1,
                                    ),
                                );
                                const poly = inset.length >= 3 ? inset : panel.polygon;
                                const pts = poly
                                    .map((p) => {
                                        const rx =
                                            (p.x - panel.bounds.x) /
                                            Math.max(1, panel.bounds.width);
                                        const ry =
                                            (p.y - panel.bounds.y) /
                                            Math.max(1, panel.bounds.height);
                                        return `${rx.toFixed(4)},${ry.toFixed(4)}`;
                                    })
                                    .join(' ');
                                return (
                                    <mask
                                        key={panel.id}
                                        id={`${pageUid}-fade-${panel.id}`}
                                        maskContentUnits="objectBoundingBox"
                                    >
                                        <rect width="1" height="1" fill="black" />
                                        <polygon
                                            points={pts}
                                            fill="white"
                                            filter={`url(#${pageUid}-fade-blur)`}
                                        />
                                    </mask>
                                );
                            })}
                        </defs>
                    </svg>
                )}

                {/* Layer 1: Paper background */}
                <div
                    data-manga-layer="paper"
                    className={styles.paperLayer}
                    style={{ backgroundColor: effectivePaperColor }}
                >
                    {background}
                </div>

                {/* Layer 2: Clipped panel art cells in strict DOM reading order (1..N) */}
                <div
                    data-manga-layer="art"
                    className={
                        resolvedMode === 'stack' ? styles.artLayerStacked : styles.artLayerCanvas
                    }
                >
                    {computed.panels.map((panel) => {
                        const meta = parsed.panelMeta.get(panel.id);
                        const slotContent =
                            panelSlots && panel.id in panelSlots
                                ? panelSlots[panel.id]
                                : meta?.content;
                        const panelBg =
                            panel.background ??
                            (panel.paperTheme
                                ? PAPER_THEME_COLORS[panel.paperTheme]
                                : paperTheme === 'dark'
                                  ? '#111827'
                                  : '#ffffff');

                        const isFade = resolvedMode === 'page' && panel.borderStyle === 'fade';
                        const safePadVars: Record<`--${string}`, string> = {
                            '--koma-safe-top': `${panel.safePaddingPercent.top}%`,
                            '--koma-safe-right': `${panel.safePaddingPercent.right}%`,
                            '--koma-safe-bottom': `${panel.safePaddingPercent.bottom}%`,
                            '--koma-safe-left': `${panel.safePaddingPercent.left}%`,
                        };

                        const panelStyle: React.CSSProperties & Record<`--${string}`, string> =
                            resolvedMode === 'stack'
                                ? {
                                      ...safePadVars,
                                      background: panelBg,
                                      ...getStackBorderCss(
                                          panel.borderStyle,
                                          panel.borderWidth,
                                          panel.borderColor,
                                          panel.borderRadius,
                                      ),
                                      ...meta?.style,
                                  }
                                : {
                                      ...safePadVars,
                                      left: `${panel.boundsPercent.x}%`,
                                      top: `${panel.boundsPercent.y}%`,
                                      width: `${panel.boundsPercent.width}%`,
                                      height: `${panel.boundsPercent.height}%`,
                                      clipPath: panel.clipPathLocal,
                                      WebkitClipPath: panel.clipPathLocal,
                                      ...(isFade
                                          ? {
                                                mask: `url(#${pageUid}-fade-${panel.id})`,
                                                WebkitMask: `url(#${pageUid}-fade-${panel.id})`,
                                            }
                                          : {}),
                                      background: panelBg,
                                      ...meta?.style,
                                  };

                        const innerStyle: React.CSSProperties | undefined =
                            resolvedMode === 'page' && meta?.safeContent
                                ? {
                                      paddingTop: `${panel.safePaddingPercent.top}%`,
                                      paddingRight: `${panel.safePaddingPercent.right}%`,
                                      paddingBottom: `${panel.safePaddingPercent.bottom}%`,
                                      paddingLeft: `${panel.safePaddingPercent.left}%`,
                                  }
                                : undefined;

                        return (
                            <PanelContext.Provider key={panel.id} value={{ panel }}>
                                <div
                                    data-koma-panel="true"
                                    data-koma-id={panel.id}
                                    data-reading-order={panel.readingOrder}
                                    data-bleed={panel.bleedEdges.join(',') || 'none'}
                                    data-open-edges={panel.openEdges.join(',') || 'none'}
                                    data-border-style={panel.borderStyle}
                                    aria-label={
                                        panel.label
                                            ? `Panel ${panel.readingOrder}: ${panel.label}`
                                            : `Panel ${panel.readingOrder}`
                                    }
                                    className={[
                                        resolvedMode === 'stack'
                                            ? styles.panelStacked
                                            : styles.panelCell,
                                        meta?.className ?? '',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                    style={panelStyle}
                                >
                                    <div className={styles.panelInner} style={innerStyle}>
                                        {slotContent}
                                    </div>
                                    {showReadingOrderBadges && resolvedMode === 'stack' && (
                                        <span
                                            className={styles.readingBadgeStacked}
                                            data-reading-badge={panel.readingOrder}
                                            aria-hidden="true"
                                        >
                                            {panel.readingOrder}
                                        </span>
                                    )}
                                </div>
                            </PanelContext.Provider>
                        );
                    })}
                </div>

                {/* Unclipped interior reading-order badges in canvas mode */}
                {showReadingOrderBadges && resolvedMode === 'page' && (
                    <div className={styles.badgeLayer} aria-hidden="true">
                        {computed.panels.map((panel) => (
                            <span
                                key={`badge-${panel.id}`}
                                className={styles.readingBadgeCanvas}
                                data-reading-badge={panel.readingOrder}
                                style={{
                                    left: `${panel.badgeAnchorPercent.x}%`,
                                    top: `${panel.badgeAnchorPercent.y}%`,
                                }}
                            >
                                {panel.readingOrder}
                            </span>
                        ))}
                    </div>
                )}

                {/* Layer 3: Synchronized SVG ink borders (canvas mode only) */}
                {resolvedMode === 'page' && (
                    <svg
                        data-manga-layer="border"
                        className={styles.borderLayer}
                        viewBox={`0 0 ${computed.width} ${computed.height}`}
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        {computed.panels.map((panel) => {
                            if (panel.borderPaths.length === 0) return null;
                            const dashArray =
                                panel.borderStyle === 'dashed'
                                    ? `${panel.borderWidth * 3.5} ${panel.borderWidth * 2.2}`
                                    : undefined;
                            return (
                                <g key={`${pageUid}-${panel.id}`} data-border-for={panel.id}>
                                    {panel.borderPaths.map((d, pathIdx) => {
                                        const isCrackSpur =
                                            panel.borderStyle === 'shattered' && pathIdx > 0;
                                        return (
                                            <path
                                                key={pathIdx}
                                                d={d}
                                                fill="none"
                                                stroke={panel.borderColor}
                                                strokeWidth={
                                                    isCrackSpur
                                                        ? Math.max(1.2, panel.borderWidth * 0.55)
                                                        : panel.borderWidth
                                                }
                                                strokeLinejoin="miter"
                                                strokeMiterlimit={12}
                                                strokeLinecap={
                                                    panel.borderStyle === 'dashed' ||
                                                    panel.borderStyle === 'pen' ||
                                                    isCrackSpur
                                                        ? 'round'
                                                        : 'square'
                                                }
                                                strokeDasharray={dashArray}
                                            />
                                        );
                                    })}
                                </g>
                            );
                        })}
                    </svg>
                )}

                {/* Optional commercial manuscript guides (内枠 + tombo registration marks + spine band) */}
                {resolvedMode === 'page' && showManuscriptGuides && (
                    <svg
                        data-manga-layer="guides"
                        className={styles.guidesLayer}
                        viewBox={`0 0 ${computed.width} ${computed.height}`}
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        {/* Live inner frame (内枠) */}
                        <rect
                            x={computed.liveArea.x}
                            y={computed.liveArea.y}
                            width={computed.liveArea.width}
                            height={computed.liveArea.height}
                            fill="none"
                            stroke="#0284c7"
                            strokeWidth={1.1}
                            strokeDasharray="6 4"
                            opacity={0.72}
                        />
                        {/* Center spine safety band on unified spread */}
                        {computed.spineZone && (
                            <>
                                <rect
                                    x={computed.spineZone.x}
                                    y={0}
                                    width={computed.spineZone.width}
                                    height={computed.height}
                                    fill="rgba(14, 165, 233, 0.08)"
                                    stroke="#0284c7"
                                    strokeWidth={0.9}
                                    strokeDasharray="4 4"
                                />
                                <line
                                    x1={computed.width / 2}
                                    y1={0}
                                    x2={computed.width / 2}
                                    y2={computed.height}
                                    stroke="#0284c7"
                                    strokeWidth={1.2}
                                    opacity={0.85}
                                />
                            </>
                        )}
                        {/* Center registration crosses (センタートンボ) */}
                        <g stroke="#0284c7" strokeWidth={1.1} opacity={0.85}>
                            <line
                                x1={computed.width / 2 - 14}
                                y1={8}
                                x2={computed.width / 2 + 14}
                                y2={8}
                            />
                            <line x1={computed.width / 2} y1={2} x2={computed.width / 2} y2={16} />
                            <line
                                x1={computed.width / 2 - 14}
                                y1={computed.height - 8}
                                x2={computed.width / 2 + 14}
                                y2={computed.height - 8}
                            />
                            <line
                                x1={computed.width / 2}
                                y1={computed.height - 16}
                                x2={computed.width / 2}
                                y2={computed.height - 2}
                            />
                            <line
                                x1={2}
                                y1={computed.height / 2}
                                x2={16}
                                y2={computed.height / 2}
                            />
                            <line
                                x1={8}
                                y1={computed.height / 2 - 14}
                                x2={8}
                                y2={computed.height / 2 + 14}
                            />
                            <line
                                x1={computed.width - 16}
                                y1={computed.height / 2}
                                x2={computed.width - 2}
                                y2={computed.height / 2}
                            />
                            <line
                                x1={computed.width - 8}
                                y1={computed.height / 2 - 14}
                                x2={computed.width - 8}
                                y2={computed.height / 2 + 14}
                            />
                        </g>
                    </svg>
                )}

                {/* Unified double-page spread realistic binding spine shading */}
                {showUnifiedSpine && (
                    <div
                        className={styles.unifiedSpineShadow}
                        data-manga-layer="spine"
                        aria-hidden="true"
                    />
                )}

                {/* Tactile print paper texture overlay (grain, newsprint vignette, or halftone) */}
                {paperTexture !== 'none' && (
                    <div
                        data-manga-layer="texture"
                        data-texture-kind={paperTexture}
                        className={[
                            styles.textureLayer,
                            paperTexture === 'halftone' ? styles.textureHalftone : '',
                            paperTexture === 'newsprint' ? styles.textureNewsprintVignette : '',
                        ]
                            .filter(Boolean)
                            .join(' ')}
                        aria-hidden="true"
                    >
                        {paperTexture !== 'halftone' && (
                            <svg
                                width="100%"
                                height="100%"
                                preserveAspectRatio="none"
                                style={{ display: 'block', width: '100%', height: '100%' }}
                            >
                                <defs>
                                    <filter id={`${pageUid}-paper-grain`}>
                                        <feTurbulence
                                            type="fractalNoise"
                                            baseFrequency={TEXTURE_NOISE_CONFIG[paperTexture].freq}
                                            numOctaves={TEXTURE_NOISE_CONFIG[paperTexture].octaves}
                                            seed="42"
                                            stitchTiles="stitch"
                                        />
                                        <feColorMatrix type="saturate" values="0" />
                                        <feComponentTransfer>
                                            <feFuncR
                                                type="linear"
                                                slope={TEXTURE_NOISE_CONFIG[paperTexture].contrast}
                                                intercept={
                                                    -(
                                                        TEXTURE_NOISE_CONFIG[paperTexture]
                                                            .contrast - 1
                                                    ) / 2
                                                }
                                            />
                                            <feFuncG
                                                type="linear"
                                                slope={TEXTURE_NOISE_CONFIG[paperTexture].contrast}
                                                intercept={
                                                    -(
                                                        TEXTURE_NOISE_CONFIG[paperTexture]
                                                            .contrast - 1
                                                    ) / 2
                                                }
                                            />
                                            <feFuncB
                                                type="linear"
                                                slope={TEXTURE_NOISE_CONFIG[paperTexture].contrast}
                                                intercept={
                                                    -(
                                                        TEXTURE_NOISE_CONFIG[paperTexture]
                                                            .contrast - 1
                                                    ) / 2
                                                }
                                            />
                                        </feComponentTransfer>
                                    </filter>
                                </defs>
                                <rect
                                    width="100%"
                                    height="100%"
                                    filter={`url(#${pageUid}-paper-grain)`}
                                    opacity={TEXTURE_NOISE_CONFIG[paperTexture].opacity}
                                />
                            </svg>
                        )}
                    </div>
                )}

                {/* Layer 4: Breakout portal host (characters/effects escaping panel borders) */}
                <div
                    ref={setBreakoutRef}
                    data-manga-layer="breakout"
                    className={styles.breakoutLayer}
                />

                {/* Layer 5: Overlay portal host (dialogue bubbles + floating inset & cut-in panels) */}
                <div
                    ref={setOverlayRef}
                    data-manga-layer="overlay"
                    className={styles.overlayLayer}
                />

                {parsed.floatingElements}
            </div>
        </MangaPageProvider>
    );
};
MangaPage.displayName = 'MangaPage';
