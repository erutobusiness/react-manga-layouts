import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
    computePageLayout,
    type ComputedPageLayout,
    type LayoutNode,
    type PageLayoutOptions,
    type PageMargin,
    type PageSide,
    type PanelNode,
    type PaperFormat,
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
    KomaFrame,
    KomaInset,
    KomaSplit,
    KomaTier,
    type KomaFrameProps,
    type KomaSplitProps,
    type KomaTierProps,
} from '../KomaSplit';
import { sanitizePositive } from '../../utils/validation';
import styles from './MangaPage.module.css';

export type MangaPageResponsiveMode = 'page' | 'stack' | 'auto';

export interface MangaPageProps {
    /** Standard manga paper format preset (`b5`, `a4`, `tankobon`, `yonkoma`, etc.). @default 'b5' */
    format?: PaperFormat;
    /** Explicit width / height ratio (number or `'182 / 257'` string). Overrides `format`. */
    aspectRatio?: number | string;
    /** Reference width in isotropic layout units. @default 600 */
    referenceWidth?: number;
    /** Logical reading direction (`rtl` for Japanese manga, `ltr` for Western comics). @default 'rtl' */
    readingDirection?: ReadingDirection;
    /** Side inside a double-page spread (auto-detected when inside `<MangaSpread>`). */
    pageSide?: PageSide;
    /** Vertical gap between tiers (wider by default for Japanese manga Z-flow). @default 18 */
    rowGutter?: number;
    /** Horizontal gap between panels in the same tier. @default 8 */
    columnGutter?: number;
    /** Outer page margin around the live panel grid. @default 20 */
    margin?: PageMargin;
    /** Default panel ink border width. @default 3 */
    borderWidth?: number;
    /** Default panel ink border color. @default '#111111' */
    borderColor?: string;
    /** Maximum divider slant angle in degrees. @default 26 */
    maxAngle?: number;
    /** Paper surface theme (`white`, `dark` for flashbacks, `cream`, or `transparent`). @default 'white' */
    paperTheme?: PaperTheme;
    /** Custom paper background color (overrides `paperTheme`). */
    paperColor?: string;
    /** Optional full-page background element rendered on the `paper` layer beneath all panels. */
    background?: React.ReactNode;
    /**
     * Responsive display mode:
     * - `'page'`: always preserves full manga page geometry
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
    /** Displays reading-order number badges (`1..N`) on each panel (useful for debugging and studios). @default false */
    showReadingOrderBadges?: boolean;
    /** Optional callback fired whenever the computed page geometry changes. */
    onLayoutComputed?: (computed: ComputedPageLayout) => void;
    /** Accessible page label. */
    ariaLabel?: string;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

interface ParsedPanelMeta {
    content: React.ReactNode;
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
    dark: '#0b0f19',
    cream: '#faf6ec',
    transparent: 'transparent',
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
        if (el.type === KomaInset) {
            floatingElements.push(el);
            return null;
        }

        if (el.type === KomaFrame) {
            const props = el.props as KomaFrameProps;
            const id = props.id ?? `koma-${++autoId}`;
            panelMeta.set(id, {
                content: props.children,
                className: props.className,
                style: props.style,
            });
            const node: PanelNode = {
                type: 'panel',
                id,
                ratio: props.ratio,
                bleed: props.bleed,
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

        // Treat unknown direct elements as floating overlays so users can compose freely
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
    if (borderStyle === 'none' || borderWidth <= 0) {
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
    referenceWidth = 600,
    readingDirection,
    pageSide,
    rowGutter,
    columnGutter,
    margin,
    borderWidth = 3,
    borderColor,
    maxAngle = 26,
    paperTheme = 'white',
    paperColor,
    background,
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
    children,
}) => {
    const spreadCtx = useSpreadContext();
    const spreadSide = useSpreadPageSide();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
    const [breakoutHost, setBreakoutHost] = useState<HTMLDivElement | null>(null);
    const [overlayHost, setOverlayHost] = useState<HTMLDivElement | null>(null);
    const pageUid = useId();

    const setBreakoutRef = useCallback((node: HTMLDivElement | null) => {
        setBreakoutHost(node);
    }, []);
    const setOverlayRef = useCallback((node: HTMLDivElement | null) => {
        setOverlayHost(node);
    }, []);

    const effectiveDirection: ReadingDirection =
        readingDirection ?? spreadCtx?.readingDirection ?? 'rtl';
    const effectiveSide: PageSide = pageSide ?? spreadSide ?? 'single';
    const effectivePaperColor = paperColor ?? PAPER_THEME_COLORS[paperTheme];
    const effectiveBorderColor = borderColor ?? (paperTheme === 'dark' ? '#f8fafc' : '#111111');

    const safeBreakpoint = sanitizePositive(stackBreakpoint, 160, 480);

    useEffect(() => {
        if (responsive !== 'auto' || spreadCtx?.forcedMode) return;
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
    }, [responsive, spreadCtx?.forcedMode]);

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

    const contextValue = useMemo(
        () => ({
            layout: computed,
            mode: resolvedMode,
            paperTheme,
            paperColor: effectivePaperColor,
            inkColor: effectiveBorderColor,
            breakoutHost,
            overlayHost,
        }),
        [
            computed,
            resolvedMode,
            paperTheme,
            effectivePaperColor,
            effectiveBorderColor,
            breakoutHost,
            overlayHost,
        ],
    );

    const cssVars: React.CSSProperties & Record<`--${string}`, string | number> = {
        '--manga-paper': effectivePaperColor,
        '--manga-ink': effectiveBorderColor,
        '--manga-border-width': `${borderWidth}px`,
        '--manga-page-width': computed.width,
        '--manga-page-height': computed.height,
        '--manga-stack-gap': `${stackGap}px`,
        ...(resolvedMode === 'page'
            ? { aspectRatio: `${computed.width} / ${computed.height}` }
            : {}),
        ...style,
    };

    return (
        <MangaPageProvider value={contextValue}>
            <div
                ref={containerRef}
                role="region"
                aria-label={ariaLabel}
                data-manga-page="true"
                data-manga-mode={resolvedMode}
                data-reading-direction={effectiveDirection}
                data-page-side={effectiveSide}
                data-paper-theme={paperTheme}
                className={[
                    styles.page,
                    resolvedMode === 'stack' ? styles.pageStacked : styles.pageCanvas,
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
                style={cssVars}
            >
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

                        const panelStyle: React.CSSProperties =
                            resolvedMode === 'stack'
                                ? {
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
                                      left: `${panel.boundsPercent.x}%`,
                                      top: `${panel.boundsPercent.y}%`,
                                      width: `${panel.boundsPercent.width}%`,
                                      height: `${panel.boundsPercent.height}%`,
                                      clipPath: panel.clipPathLocal,
                                      WebkitClipPath: panel.clipPathLocal,
                                      background: panelBg,
                                      ...meta?.style,
                                  };

                        return (
                            <PanelContext.Provider key={panel.id} value={{ panel }}>
                                <div
                                    data-koma-panel="true"
                                    data-koma-id={panel.id}
                                    data-reading-order={panel.readingOrder}
                                    data-bleed={panel.bleedEdges.join(',') || 'none'}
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
                                    <div className={styles.panelInner}>{slotContent}</div>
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
                                    {panel.borderPaths.map((d, pathIdx) => (
                                        <path
                                            key={pathIdx}
                                            d={d}
                                            fill="none"
                                            stroke={panel.borderColor}
                                            strokeWidth={panel.borderWidth}
                                            strokeLinejoin="miter"
                                            strokeMiterlimit={12}
                                            strokeLinecap={
                                                panel.borderStyle === 'dashed' ? 'round' : 'square'
                                            }
                                            strokeDasharray={dashArray}
                                        />
                                    ))}
                                </g>
                            );
                        })}
                    </svg>
                )}

                {/* Layer 4: Breakout portal host (characters/effects escaping panel borders) */}
                <div
                    ref={setBreakoutRef}
                    data-manga-layer="breakout"
                    className={styles.breakoutLayer}
                />

                {/* Layer 5: Overlay portal host (dialogue bubbles + floating inset panels) */}
                <div
                    ref={setOverlayRef}
                    data-manga-layer="overlay"
                    className={styles.overlayLayer}
                />

                {/* Floating declarative extras such as direct <KomaInset> children */}
                {parsed.floatingElements}
            </div>
        </MangaPageProvider>
    );
};
MangaPage.displayName = 'MangaPage';
