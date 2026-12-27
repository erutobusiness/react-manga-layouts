import React from 'react';
import { createPortal } from 'react-dom';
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
     * Renders a crisp opaque contour backing behind the element (inspired by CLIP STUDIO PAINT's
     * white-fill masking layer) so intersecting panel borders do not cut through the character.
     * @default false
     */
    whiteBacking?: boolean;
    /** Backing outline color (defaults to the current page paper color, adapting to dark flashbacks). */
    backingColor?: string;
    /** Thickness of the white backing contour in pixels. @default 4 */
    backingSize?: number;
    /** Custom stacking order within the target layer. */
    zIndex?: number;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

function resolveAnchorCoordinates(
    anchor: BreakoutAnchor,
    bounds: { x: number; y: number; width: number; height: number },
): { left: number; top: number; tx: string; ty: string } {
    const cx = bounds.x + bounds.width / 2;
    const cy = bounds.y + bounds.height / 2;
    switch (anchor) {
        case 'top-left':
            return { left: bounds.x, top: bounds.y, tx: '0%', ty: '0%' };
        case 'top':
            return { left: cx, top: bounds.y, tx: '-50%', ty: '0%' };
        case 'top-right':
            return { left: bounds.x + bounds.width, top: bounds.y, tx: '-100%', ty: '0%' };
        case 'left':
            return { left: bounds.x, top: cy, tx: '0%', ty: '-50%' };
        case 'right':
            return { left: bounds.x + bounds.width, top: cy, tx: '-100%', ty: '-50%' };
        case 'bottom-left':
            return { left: bounds.x, top: bounds.y + bounds.height, tx: '0%', ty: '-100%' };
        case 'bottom':
            return { left: cx, top: bounds.y + bounds.height, tx: '-50%', ty: '-100%' };
        case 'bottom-right':
            return {
                left: bounds.x + bounds.width,
                top: bounds.y + bounds.height,
                tx: '-100%',
                ty: '-100%',
            };
        case 'center':
        default:
            return { left: cx, top: cy, tx: '-50%', ty: '-50%' };
    }
}

function toCssLength(value: number | string | undefined): string {
    if (value === undefined) return '0px';
    if (typeof value === 'number') return `${Number.isFinite(value) ? value : 0}px`;
    return value;
}

function buildBackingFilter(color: string, size: number): string {
    const s = clamp(size, 1, 16, 4);
    const shadows: string[] = [];
    const directions = 12;
    for (let i = 0; i < directions; i += 1) {
        const theta = (i * 2 * Math.PI) / directions;
        const dx = Number((Math.cos(theta) * s).toFixed(2));
        const dy = Number((Math.sin(theta) * s).toFixed(2));
        shadows.push(`drop-shadow(${dx}px ${dy}px 0 ${color})`);
    }
    return shadows.join(' ');
}

/**
 * Escapes the parent `<KomaFrame>` clip-path by portaling into the page's dedicated
 * `breakout` or `dialogue` layer while staying anchored to the panel's coordinates.
 */
export const KomaBreakout: React.FC<KomaBreakoutProps> = ({
    layer = 'breakout',
    anchor = 'center',
    offset,
    whiteBacking = false,
    backingColor,
    backingSize = 4,
    zIndex,
    className = '',
    style,
    children,
}) => {
    const pageCtx = useMangaPageContext();
    const panelCtx = usePanelContext();

    const effectiveBackingColor = backingColor ?? pageCtx?.paperColor ?? '#ffffff';
    const backingFilter = whiteBacking
        ? buildBackingFilter(effectiveBackingColor, sanitizeNonNegative(backingSize, 4))
        : undefined;

    // Fallback (stack mode, SSR, or standalone usage): render safely inside panel bounds
    if (!pageCtx || !panelCtx || pageCtx.mode === 'stack') {
        const inlineStyle: React.CSSProperties = {
            ...(backingFilter ? { filter: backingFilter } : {}),
            ...(zIndex !== undefined ? { zIndex } : {}),
            ...style,
        };
        return (
            <div
                className={
                    className ? `${styles.breakoutStacked} ${className}` : styles.breakoutStacked
                }
                data-manga-breakout="stacked"
                data-manga-layer={layer}
                style={inlineStyle}
            >
                {children}
            </div>
        );
    }

    const host = layer === 'dialogue' ? pageCtx.overlayHost : pageCtx.breakoutHost;
    if (!host) return null;

    const coords = resolveAnchorCoordinates(anchor, panelCtx.panel.boundsPercent);
    const ox = toCssLength(offset?.x);
    const oy = toCssLength(offset?.y);

    const portalStyle: React.CSSProperties = {
        left: `${coords.left}%`,
        top: `${coords.top}%`,
        transform: `translate(calc(${coords.tx} + ${ox}), calc(${coords.ty} + ${oy}))`,
        ...(backingFilter ? { filter: backingFilter } : {}),
        ...(zIndex !== undefined ? { zIndex } : {}),
        ...style,
    };

    return createPortal(
        <div
            className={className ? `${styles.breakoutPortal} ${className}` : styles.breakoutPortal}
            data-manga-breakout="portal"
            data-manga-layer={layer}
            data-parent-koma={panelCtx.panel.id}
            style={portalStyle}
        >
            {children}
        </div>,
        host,
    );
};
KomaBreakout.displayName = 'KomaBreakout';

export interface KomaInsetProps {
    /** Left position as a percentage of page width (`0..100`). */
    x: number;
    /** Top position as a percentage of page height (`0..100`). */
    y: number;
    /** Width as a percentage of page width (`5..100`). */
    width: number;
    /** Height as a percentage of page height (`5..100`). */
    height: number;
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

/**
 * Floating inset panel (重ねコマ) layered cleanly over underlying panels in the page overlay layer,
 * complete with a crisp paper halo margin and independent ink frame.
 */
export const KomaInset: React.FC<KomaInsetProps> = ({
    x,
    y,
    width,
    height,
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

    const borderCssStyle: React.CSSProperties =
        borderStyle === 'none'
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
                  borderRadius: borderStyle === 'rounded' ? 12 : 0,
              };

    const isStacked = pageCtx?.mode === 'stack';

    const outerStyle: React.CSSProperties = isStacked
        ? {
              padding: safeGutter,
              background: haloColor,
              ...(zIndex !== undefined ? { zIndex } : {}),
              ...style,
          }
        : {
              left: `${safeX}%`,
              top: `${safeY}%`,
              width: `${safeW}%`,
              height: `${safeH}%`,
              padding: safeGutter,
              background: haloColor,
              transform: safeAngle !== 0 ? `rotate(${safeAngle}deg)` : undefined,
              boxShadow: shadow ? '0 8px 20px rgba(0, 0, 0, 0.22)' : undefined,
              ...(zIndex !== undefined ? { zIndex } : {}),
              ...style,
          };

    const content = (
        <div
            className={[isStacked ? styles.insetStacked : styles.insetPortal, className]
                .filter(Boolean)
                .join(' ')}
            role={label ? 'region' : undefined}
            aria-label={label}
            data-manga-inset="true"
            data-manga-layer="overlay"
            style={outerStyle}
        >
            <div className={styles.insetInner} style={{ background, ...borderCssStyle }}>
                {children}
            </div>
        </div>
    );

    if (pageCtx && !isStacked && pageCtx.overlayHost) {
        return createPortal(content, pageCtx.overlayHost);
    }

    return content;
};
KomaInset.displayName = 'KomaInset';
