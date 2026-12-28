import React, { useId } from 'react';
import { createPortal } from 'react-dom';
import { computeBreakoutClipPathPage, mapLogicalEdges, type BleedSpec } from '../../core';
import { useMangaPageContext, usePanelContext } from '../../context/MangaLayoutContext';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './KomaLayers.module.css';

export type BreakoutAnchor =
    | 'center'
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right';

export interface KomaBreakoutProps {
    /**
     * Target manga stacking layer:
     * - `'breakout'`: above panel ink borders (characters, weapons, action limbs)
     * - `'dialogue'`: topmost overlay layer (speech bubbles, onomatopoeia, manpu)
     * @default 'breakout'
     */
    layer?: 'breakout' | 'dialogue';
    /** Anchor point relative to the parent panel's bounding box. @default 'center' */
    anchor?: BreakoutAnchor;
    /** Pixel or CSS length offset applied from the anchor point. */
    offset?: { x?: number | string; y?: number | string };
    /**
     * Which parent panel edges this breakout is allowed to cross (`'all'` by default).
     * Pass e.g. `['top']` for commercial manga half-clipped breakouts: the character's head/weapon
     * breaks out past the top ink border while the torso stays cleanly clipped at the bottom border!
     * @default 'all'
     */
    escapeEdges?: BleedSpec;
    /**
     * Renders a smooth, isotropic opaque contour backing behind the element via SVG dilation
     * (`feMorphology` + soft circular smoothing), replicating CLIP STUDIO PAINT's border masking
     * so intersecting panel ink lines never slice through the character.
     * @default false
     */
    whiteBacking?: boolean;
    /** Backing outline color (defaults to the current page paper color, adapting to dark flashbacks). */
    backingColor?: string;
    /** Thickness of the white backing contour in pixels. @default 5 */
    backingSize?: number;
    /**
     * Scales breakout content and numeric `offset` values proportionally with the rendered
     * `<MangaPage>` width relative to its layout reference width (`--koma-page-scale`),
     * preventing speech bubbles and character cutouts from overflowing or colliding on narrow screens.
     * @default true
     */
    scaleWithPage?: boolean;
    /** Custom stacking order within the target layer. */
    zIndex?: number;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

function resolveAnchorCoordinates(
    anchor: BreakoutAnchor,
    bounds: { x: number; y: number; width: number; height: number },
): {
    posStyle: React.CSSProperties;
    tx: string;
    ty: string;
    originX: string;
    originY: string;
} {
    const cx = bounds.x + bounds.width / 2;
    const cy = bounds.y + bounds.height / 2;
    const rightInset = Number((100 - (bounds.x + bounds.width)).toFixed(4));
    const bottomInset = Number((100 - (bounds.y + bounds.height)).toFixed(4));
    switch (anchor) {
        case 'top-left':
            return {
                posStyle: { left: `${bounds.x}%`, top: `${bounds.y}%` },
                tx: '0%',
                ty: '0%',
                originX: '0%',
                originY: '0%',
            };
        case 'top':
            return {
                posStyle: { left: `${cx}%`, top: `${bounds.y}%` },
                tx: '-50%',
                ty: '0%',
                originX: '50%',
                originY: '0%',
            };
        case 'top-right':
            return {
                posStyle: { right: `${rightInset}%`, top: `${bounds.y}%` },
                tx: '0%',
                ty: '0%',
                originX: '100%',
                originY: '0%',
            };
        case 'left':
            return {
                posStyle: { left: `${bounds.x}%`, top: `${cy}%` },
                tx: '0%',
                ty: '-50%',
                originX: '0%',
                originY: '50%',
            };
        case 'right':
            return {
                posStyle: { right: `${rightInset}%`, top: `${cy}%` },
                tx: '0%',
                ty: '-50%',
                originX: '100%',
                originY: '50%',
            };
        case 'bottom-left':
            return {
                posStyle: { left: `${bounds.x}%`, bottom: `${bottomInset}%` },
                tx: '0%',
                ty: '0%',
                originX: '0%',
                originY: '100%',
            };
        case 'bottom':
            return {
                posStyle: { left: `${cx}%`, bottom: `${bottomInset}%` },
                tx: '-50%',
                ty: '0%',
                originX: '50%',
                originY: '100%',
            };
        case 'bottom-right':
            return {
                posStyle: { right: `${rightInset}%`, bottom: `${bottomInset}%` },
                tx: '0%',
                ty: '0%',
                originX: '100%',
                originY: '100%',
            };
        case 'center':
        default:
            return {
                posStyle: { left: `${cx}%`, top: `${cy}%` },
                tx: '-50%',
                ty: '-50%',
                originX: '50%',
                originY: '50%',
            };
    }
}

function resolveStackedAnchorStyle(anchor: BreakoutAnchor): React.CSSProperties {
    switch (anchor) {
        case 'top-left':
            return { top: 8, left: 8 };
        case 'top':
            return { top: 8, left: '50%', transform: 'translateX(-50%)' };
        case 'top-right':
            return { top: 8, right: 8 };
        case 'left':
            return { top: '50%', left: 8, transform: 'translateY(-50%)' };
        case 'right':
            return { top: '50%', right: 8, transform: 'translateY(-50%)' };
        case 'bottom-left':
            return { bottom: 8, left: 8 };
        case 'bottom':
            return { bottom: 8, left: '50%', transform: 'translateX(-50%)' };
        case 'bottom-right':
            return { bottom: 8, right: 8 };
        case 'center':
        default:
            return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    }
}

function toCssLength(value: number | string | undefined, scale = 1): string {
    if (value === undefined) return '0px';
    if (typeof value === 'number') {
        const n = Number.isFinite(value) ? value * scale : 0;
        return `${Number(n.toFixed(2))}px`;
    }
    return value;
}

const SvgBackingFilterDef: React.FC<{ id: string; color: string; size: number }> = ({
    id,
    color,
    size,
}) => {
    const r = clamp(size, 1, 18, 5);
    const blur = Number(Math.max(0.6, r * 0.32).toFixed(2));
    return (
        <svg
            width="0"
            height="0"
            aria-hidden="true"
            focusable="false"
            style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
        >
            <defs>
                <filter
                    id={id}
                    x="-35%"
                    y="-35%"
                    width="170%"
                    height="170%"
                    colorInterpolationFilters="sRGB"
                >
                    {/* Dilate alpha then softly round corners and threshold for crisp circular halo */}
                    <feMorphology in="SourceAlpha" operator="dilate" radius={r} result="dilated" />
                    <feGaussianBlur in="dilated" stdDeviation={blur} result="softened" />
                    <feComponentTransfer in="softened" result="crispHalo">
                        <feFuncA type="linear" slope="14" intercept="-5" />
                    </feComponentTransfer>
                    <feFlood floodColor={color} result="haloColor" />
                    <feComposite
                        in="haloColor"
                        in2="crispHalo"
                        operator="in"
                        result="coloredHalo"
                    />
                    <feMerge>
                        <feMergeNode in="coloredHalo" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
        </svg>
    );
};

/**
 * Escapes the parent `<KomaFrame>` clip-path by portaling into the page's dedicated
 * `breakout` or `dialogue` layer. Supports half-clipped breakouts (`escapeEdges={['top']}`)
 * and smooth SVG dilation white backing.
 */
export const KomaBreakout: React.FC<KomaBreakoutProps> = ({
    layer = 'breakout',
    anchor = 'center',
    offset,
    escapeEdges = 'all',
    whiteBacking = false,
    backingColor,
    backingSize = 5,
    scaleWithPage = true,
    zIndex,
    className = '',
    style,
    children,
}) => {
    const pageCtx = useMangaPageContext();
    const panelCtx = usePanelContext();
    const rawUid = useId();
    const filterId = `koma-backing-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

    const effectiveBackingColor = backingColor ?? pageCtx?.paperColor ?? '#ffffff';
    const safeBackingSize = sanitizeNonNegative(backingSize, 5);
    const backingFilterStyle = whiteBacking ? `url(#${filterId})` : undefined;

    if (!pageCtx || !panelCtx || pageCtx.mode === 'stack') {
        const isDialogueOverlay = layer === 'dialogue' && pageCtx?.mode === 'stack';
        const anchorStyle = isDialogueOverlay ? resolveStackedAnchorStyle(anchor) : undefined;
        const inlineStyle: React.CSSProperties = {
            ...anchorStyle,
            ...(backingFilterStyle ? { filter: backingFilterStyle } : {}),
            ...(zIndex !== undefined ? { zIndex } : {}),
            ...style,
        };
        const stackedClass = isDialogueOverlay
            ? styles.breakoutStackedOverlay
            : styles.breakoutStacked;
        return (
            <div
                className={className ? `${stackedClass} ${className}` : stackedClass}
                data-manga-breakout="stacked"
                data-manga-layer={layer}
                style={inlineStyle}
            >
                {whiteBacking && (
                    <SvgBackingFilterDef
                        id={filterId}
                        color={effectiveBackingColor}
                        size={safeBackingSize}
                    />
                )}
                {children}
            </div>
        );
    }

    const host = layer === 'dialogue' ? pageCtx.overlayHost : pageCtx.breakoutHost;
    if (!host) return null;

    const coords = resolveAnchorCoordinates(anchor, panelCtx.panel.boundsPercent);
    const effectiveScale = scaleWithPage ? pageCtx.pageScale : 1;
    const ox = toCssLength(offset?.x, effectiveScale);
    const oy = toCssLength(offset?.y, effectiveScale);

    const resolvedEscape = mapLogicalEdges(
        escapeEdges,
        pageCtx.layout.readingDirection,
        pageCtx.layout.pageSide,
    );
    const halfClipPath = computeBreakoutClipPathPage(
        panelCtx.panel.polygon,
        pageCtx.layout.width,
        pageCtx.layout.height,
        resolvedEscape,
    );

    const portalStyle: React.CSSProperties = {
        ...coords.posStyle,
        transformOrigin: `${coords.originX} ${coords.originY}`,
        transform:
            effectiveScale !== 1
                ? `translate(calc(${coords.tx} + ${ox}), calc(${coords.ty} + ${oy})) scale(${effectiveScale})`
                : `translate(calc(${coords.tx} + ${ox}), calc(${coords.ty} + ${oy}))`,
        ...(backingFilterStyle ? { filter: backingFilterStyle } : {}),
        ...(zIndex !== undefined ? { zIndex } : {}),
        ...style,
    };

    const breakoutNode = (
        <div
            className={className ? `${styles.breakoutPortal} ${className}` : styles.breakoutPortal}
            data-manga-breakout="portal"
            data-manga-layer={layer}
            data-parent-koma={panelCtx.panel.id}
            data-escape-edges={resolvedEscape.join(',') || 'none'}
            style={portalStyle}
        >
            {whiteBacking && (
                <SvgBackingFilterDef
                    id={filterId}
                    color={effectiveBackingColor}
                    size={safeBackingSize}
                />
            )}
            {children}
        </div>
    );

    if (halfClipPath !== 'none') {
        return createPortal(
            <div
                className={styles.halfClipMask}
                data-manga-half-clip="true"
                data-parent-koma={panelCtx.panel.id}
                style={{
                    clipPath: halfClipPath,
                    WebkitClipPath: halfClipPath,
                    ...(zIndex !== undefined ? { zIndex } : {}),
                }}
            >
                {breakoutNode}
            </div>,
            host,
        );
    }

    return createPortal(breakoutNode, host);
};
KomaBreakout.displayName = 'KomaBreakout';

export type InsetShape = 'rect' | 'slant' | 'circle' | 'diamond' | 'hexagon' | 'jagged';

export interface KomaInsetProps {
    /** Left position as a percentage of page width (`0..100`). */
    x: number;
    /** Top position as a percentage of page height (`0..100`). */
    y: number;
    /** Width as a percentage of page width (`5..100`). */
    width: number;
    /** Height as a percentage of page height (`5..100`). */
    height: number;
    /** Geometric silhouette of the inset panel. @default 'rect' */
    shape?: InsetShape;
    /** Optional tilt angle in degrees (clamped to `-20..20`). @default 0 */
    angle?: number;
    /** White paper halo around the inset panel so its border separates cleanly from underlying art (px). @default 6 */
    gutterFrame?: number;
    /** Halo color (defaults to page paper color). */
    gutterColor?: string;
    /** Frame ink border width (px). @default 3 */
    borderWidth?: number;
    /** Frame ink border color. */
    borderColor?: string;
    /** Frame border style. @default 'solid' */
    borderStyle?: 'solid' | 'double' | 'dashed' | 'rounded' | 'none';
    /** Inner background fill. @default '#ffffff' */
    background?: string;
    /** Optional subtle elevation shadow (off by default for flat Japanese manga print look). @default false */
    shadow?: boolean;
    /** Accessible description of the inset panel. */
    label?: string;
    zIndex?: number;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

const SHAPE_CLIP_PATHS: Record<Exclude<InsetShape, 'rect' | 'circle'>, string> = {
    slant: 'polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%)',
    diamond: 'polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)',
    hexagon: 'polygon(22% 2%, 78% 2%, 98% 50%, 78% 98%, 22% 98%, 2% 50%)',
    jagged: 'polygon(4% 12%, 22% 3%, 44% 10%, 68% 2%, 96% 11%, 92% 48%, 98% 88%, 74% 96%, 48% 90%, 24% 97%, 3% 86%, 8% 50%)',
};

const SHAPE_SVG_POLYGONS: Record<Exclude<InsetShape, 'rect' | 'circle'>, string> = {
    slant: '10,2 98,2 90,98 2,98',
    diamond: '50,3 97,50 50,97 3,50',
    hexagon: '22,3 78,3 97,50 78,97 22,97 3,50',
    jagged: '4,12 22,3 44,10 68,2 96,11 92,48 98,88 74,96 48,90 24,97 3,86 8,50',
};

/**
 * Floating inset panel (重ねコマ) supporting rectangular, slanted, circular, diamond,
 * hexagonal, and jagged impact silhouettes layered cleanly over underlying panels.
 */
export const KomaInset: React.FC<KomaInsetProps> = ({
    x,
    y,
    width,
    height,
    shape = 'rect',
    angle = 0,
    gutterFrame = 6,
    gutterColor,
    borderWidth = 3,
    borderColor,
    borderStyle = 'solid',
    background = '#ffffff',
    shadow = false,
    label,
    zIndex,
    className = '',
    style,
    children,
}) => {
    const pageCtx = useMangaPageContext();
    const safeX = clamp(x, 0, 95, 10);
    const safeY = clamp(y, 0, 95, 10);
    const safeW = clamp(width, 5, 100, 28);
    const safeH = clamp(height, 5, 100, 22);
    const safeAngle = clamp(angle, -20, 20, 0);
    const safeGutter = sanitizeNonNegative(gutterFrame, 6);
    const safeBorder = sanitizeNonNegative(borderWidth, 3);

    const haloColor = gutterColor ?? pageCtx?.paperColor ?? '#ffffff';
    const inkColor = borderColor ?? pageCtx?.inkColor ?? '#111111';
    const isStacked = pageCtx?.mode === 'stack';
    const isPolyShape = shape !== 'rect' && shape !== 'circle';

    const borderCssStyle: React.CSSProperties =
        borderStyle === 'none' || isPolyShape
            ? { border: 'none' }
            : {
                  borderStyle:
                      borderStyle === 'double'
                          ? 'double'
                          : borderStyle === 'dashed'
                            ? 'dashed'
                            : 'solid',
                  borderWidth: borderStyle === 'double' ? Math.max(4, safeBorder * 2) : safeBorder,
                  borderColor: inkColor,
                  borderRadius: shape === 'circle' ? '50%' : borderStyle === 'rounded' ? 12 : 0,
              };

    const stackedInsetWidth = clamp(safeW * 2.3, 48, 82, 64);

    const outerStyle: React.CSSProperties = isStacked
        ? {
              width: `${stackedInsetWidth}%`,
              aspectRatio: `${safeW} / ${safeH}`,
              padding: isPolyShape ? 0 : safeGutter,
              background: isPolyShape ? 'transparent' : haloColor,
              borderRadius: shape === 'circle' ? '50%' : undefined,
              ...(zIndex !== undefined ? { zIndex } : {}),
              ...style,
          }
        : {
              left: `${safeX}%`,
              top: `${safeY}%`,
              width: `${safeW}%`,
              height: `${safeH}%`,
              padding: isPolyShape ? 0 : safeGutter,
              background: isPolyShape ? 'transparent' : haloColor,
              borderRadius: shape === 'circle' ? '50%' : undefined,
              transform: safeAngle !== 0 ? `rotate(${safeAngle}deg)` : undefined,
              boxShadow: !isPolyShape && shadow ? '0 8px 20px rgba(0, 0, 0, 0.22)' : undefined,
              ...(zIndex !== undefined ? { zIndex } : {}),
              ...style,
          };

    const polyClip = isPolyShape ? SHAPE_CLIP_PATHS[shape] : undefined;

    const content = (
        <div
            className={[isStacked ? styles.insetStacked : styles.insetPortal, className]
                .filter(Boolean)
                .join(' ')}
            role={label ? 'region' : undefined}
            aria-label={label}
            data-manga-inset="true"
            data-inset-shape={shape}
            data-manga-layer="overlay"
            style={outerStyle}
        >
            {isPolyShape ? (
                <div className={styles.insetPolyWrap}>
                    {/* Paper halo backing */}
                    <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className={styles.insetPolySvg}
                        aria-hidden="true"
                    >
                        <polygon
                            points={SHAPE_SVG_POLYGONS[shape]}
                            fill={haloColor}
                            stroke={haloColor}
                            strokeWidth={safeGutter * 2.2}
                            strokeLinejoin="miter"
                            strokeMiterlimit={10}
                        />
                    </svg>
                    {/* Clipped art interior */}
                    <div
                        className={styles.insetInner}
                        style={{
                            background,
                            clipPath: polyClip,
                            WebkitClipPath: polyClip,
                        }}
                    >
                        {children}
                    </div>
                    {/* Crisp ink contour */}
                    {borderStyle !== 'none' && safeBorder > 0 && (
                        <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            className={styles.insetPolyStroke}
                            aria-hidden="true"
                        >
                            <polygon
                                points={SHAPE_SVG_POLYGONS[shape]}
                                fill="none"
                                stroke={inkColor}
                                strokeWidth={safeBorder}
                                strokeLinejoin="miter"
                                strokeMiterlimit={12}
                                strokeDasharray={
                                    borderStyle === 'dashed'
                                        ? `${safeBorder * 3} ${safeBorder * 2}`
                                        : undefined
                                }
                                vectorEffect="non-scaling-stroke"
                            />
                        </svg>
                    )}
                </div>
            ) : (
                <div className={styles.insetInner} style={{ background, ...borderCssStyle }}>
                    {children}
                </div>
            )}
        </div>
    );

    if (pageCtx && !isStacked && pageCtx.overlayHost) {
        return createPortal(content, pageCtx.overlayHost);
    }

    return content;
};
KomaInset.displayName = 'KomaInset';

export interface KomaCutInProps {
    /** Vertical center of the diagonal cut-in strip as a percentage of page height (`5..95`). @default 50 */
    y?: number;
    /** Strip thickness as a percentage of page height (`6..40`). @default 16 */
    height?: number;
    /** Slant angle in degrees (`-22..22`). @default -8 */
    angle?: number;
    /** Horizontal strip span percentage (`40..120`). @default 112 (bleeds cleanly across both edges) */
    width?: number;
    /** Paper halo framing above and below the ink lines (px). @default 7 */
    haloWidth?: number;
    /** Halo color (defaults to current page paper color). */
    haloColor?: string;
    /** Top/bottom ink border thickness (px). @default 4 */
    borderWidth?: number;
    /** Ink color (defaults to current page ink color). */
    borderColor?: string;
    /** Inner strip background fill. @default '#111111' */
    background?: string;
    /** Accessible label describing the cut-in beat. */
    label?: string;
    zIndex?: number;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

/**
 * Dramatic diagonal cut-in band (斬撃・目元カットイン帯) slicing across an entire page
 * or double-page spread with crisp paper halos and bold top/bottom ink borders.
 */
export const KomaCutIn: React.FC<KomaCutInProps> = ({
    y = 50,
    height = 16,
    angle = -8,
    width = 112,
    haloWidth = 7,
    haloColor,
    borderWidth = 4,
    borderColor,
    background = '#111111',
    label = 'Cut-in panel',
    zIndex,
    className = '',
    style,
    children,
}) => {
    const pageCtx = useMangaPageContext();
    const safeY = clamp(y, 5, 95, 50);
    const safeH = clamp(height, 6, 45, 16);
    const safeW = clamp(width, 40, 125, 112);
    const safeAngle = clamp(angle, -22, 22, -8);
    const safeHalo = sanitizeNonNegative(haloWidth, 7);
    const safeBorder = sanitizeNonNegative(borderWidth, 4);

    const resolvedHalo = haloColor ?? pageCtx?.paperColor ?? '#ffffff';
    const resolvedInk = borderColor ?? pageCtx?.inkColor ?? '#111111';
    const isStacked = pageCtx?.mode === 'stack';

    const stackedStripAspect = Number(clamp(82 / Math.max(8, safeH), 2.2, 4.5, 3.2).toFixed(2));

    const stripContent = (
        <div
            role="region"
            aria-label={label}
            data-manga-cutin="true"
            data-manga-layer="overlay"
            className={[isStacked ? styles.cutInStacked : styles.cutInPortal, className]
                .filter(Boolean)
                .join(' ')}
            style={
                isStacked
                    ? {
                          aspectRatio: `${stackedStripAspect} / 1`,
                          paddingTop: safeHalo,
                          paddingBottom: safeHalo,
                          background: resolvedHalo,
                          ...(zIndex !== undefined ? { zIndex } : {}),
                          ...style,
                      }
                    : {
                          top: `${safeY}%`,
                          left: '50%',
                          width: `${safeW}%`,
                          height: `${safeH}%`,
                          paddingTop: safeHalo,
                          paddingBottom: safeHalo,
                          background: resolvedHalo,
                          transform: `translate(-50%, -50%) rotate(${safeAngle}deg)`,
                          ...(zIndex !== undefined ? { zIndex } : {}),
                          ...style,
                      }
            }
        >
            <div
                className={styles.cutInInner}
                style={{
                    background,
                    borderTop: `${safeBorder}px solid ${resolvedInk}`,
                    borderBottom: `${safeBorder}px solid ${resolvedInk}`,
                }}
            >
                <div
                    className={styles.cutInCounter}
                    style={
                        !isStacked && safeAngle !== 0
                            ? { transform: `rotate(${-safeAngle * 0.25}deg)` }
                            : undefined
                    }
                >
                    {children}
                </div>
            </div>
        </div>
    );

    if (pageCtx && !isStacked && pageCtx.overlayHost) {
        return createPortal(
            <div className={styles.cutInViewportClip}>{stripContent}</div>,
            pageCtx.overlayHost,
        );
    }

    return stripContent;
};
KomaCutIn.displayName = 'KomaCutIn';
