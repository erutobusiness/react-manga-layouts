import React from 'react';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './Webtoon.module.css';

export type WebtoonSpacing = 'none' | 'tight' | 'normal' | 'pause' | 'scene' | 'cliffhanger';

export type WebtoonFrameStyle =
    'framed' | 'bleed' | 'inset' | 'slanted-top' | 'slanted-bottom' | 'slanted-both';

export type WebtoonBeatAlign = 'center' | 'left' | 'right';
export type WebtoonBeatWidth = 'full' | 'wide' | 'medium' | 'narrow' | number | string;

export type WebtoonReveal =
    'none' | 'fade' | 'fade-up' | 'zoom-in' | 'clip-wipe' | 'slide-left' | 'slide-right';

export interface WebtoonTransitionSpec {
    /** Starting backdrop color at the top of the transition space */
    from: string;
    /** Ending backdrop color entering this beat */
    to: string;
    /** Height of the gradient transition band in px (defaults to beat spacing height) */
    height?: number;
}

export interface WebtoonBeatProps {
    /**
     * Vertical whitespace ("ma" / scroll rhythm) preceding this beat:
     * - `'none'`: 0px
     * - `'tight'`: ~72px (rapid dialogue / action)
     * - `'normal'`: ~150px (standard narrative beat)
     * - `'pause'`: ~260px (silence / emotional breath)
     * - `'scene'`: ~420px (scene cut / time jump)
     * - `'cliffhanger'`: ~600px (dramatic drop before reveal)
     * Or pass an explicit pixel number.
     * @default 'normal'
     */
    spacing?: WebtoonSpacing | number;
    /** Horizontal alignment inside the strip for S-curve eye-flow (`left` / `right` / `center`). @default 'center' */
    align?: WebtoonBeatAlign;
    /** Horizontal width preset (`full` | `wide` | `medium` | `narrow`) or explicit CSS width. @default 'full' */
    width?: WebtoonBeatWidth;
    /** Pulls this beat upward over the previous beat (px) for overlapping speed sequences. @default 0 */
    overlap?: number;
    /** Panel framing treatment. @default 'framed' */
    frame?: WebtoonFrameStyle;
    /** Custom diagonal cut angle in degrees (`-18..18`) for slanted frame styles. @default 7 */
    slantAngle?: number;
    /**
     * Native CSS Scroll-Driven Animation (`animation-timeline: view()`) entrance effect.
     * Automatically degrades cleanly when unsupported or under `prefers-reduced-motion`.
     * @default 'none'
     */
    reveal?: WebtoonReveal;
    /** Optional inter-panel gradient transition band preceding this beat (e.g. white -> black flashback). */
    transition?: WebtoonTransitionSpec;
    /** Optional unclipped breakout element rendered above the beat's frame border (escaping characters/SFX). */
    breakout?: React.ReactNode;
    /** Minimum height of the beat panel (px or CSS length). @default 340 */
    minHeight?: number | string;
    /** Optional CSS aspect-ratio (e.g. `'4 / 5'` or `0.8`). */
    aspectRatio?: number | string;
    /** Border stroke width for framed/inset beats (px). @default 3 */
    borderWidth?: number;
    /** Border ink color. @default '#111111' */
    borderColor?: string;
    /** Panel fill background. */
    background?: string;
    /** Accessible beat description. */
    label?: string;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

export const WEBTOON_SPACING_PX: Record<WebtoonSpacing, number> = {
    none: 0,
    tight: 72,
    normal: 150,
    pause: 260,
    scene: 420,
    cliffhanger: 600,
};

const WIDTH_PRESET_MAP: Record<'full' | 'wide' | 'medium' | 'narrow', string> = {
    full: '100%',
    wide: '90%',
    medium: '76%',
    narrow: '62%',
};

function resolveBeatWidth(width: WebtoonBeatWidth): string {
    if (typeof width === 'number') return `${sanitizeNonNegative(width, 720)}px`;
    if (width in WIDTH_PRESET_MAP) {
        return WIDTH_PRESET_MAP[width as keyof typeof WIDTH_PRESET_MAP];
    }
    return width;
}

function resolveSpacingCss(spacing: WebtoonSpacing | number): { css: string; px: number } {
    if (typeof spacing === 'number') {
        const safe = sanitizeNonNegative(spacing, 150);
        return { css: `${safe}px`, px: safe };
    }
    const px = WEBTOON_SPACING_PX[spacing] ?? WEBTOON_SPACING_PX.normal;
    if (px === 0) return { css: '0px', px: 0 };
    const minPx = Math.round(px * 0.55);
    const cqi = Number(((px / 720) * 100).toFixed(2));
    return { css: `clamp(${minPx}px, ${cqi}cqi, ${px}px)`, px };
}

function buildSlantClipPath(frame: WebtoonFrameStyle, slantAngle: number): string | undefined {
    if (frame !== 'slanted-top' && frame !== 'slanted-bottom' && frame !== 'slanted-both') {
        return undefined;
    }
    const deg = clamp(slantAngle, -18, 18, 7);
    const dropPct = Math.min(24, Math.abs(Math.tan((deg * Math.PI) / 180)) * 65);
    const d = Number(dropPct.toFixed(2));
    const topLeft = deg >= 0 ? d : 0;
    const topRight = deg >= 0 ? 0 : d;
    const botRight = deg >= 0 ? 100 - d : 100;
    const botLeft = deg >= 0 ? 100 : 100 - d;

    if (frame === 'slanted-top') {
        return `polygon(0% ${topLeft}%, 100% ${topRight}%, 100% 100%, 0% 100%)`;
    }
    if (frame === 'slanted-bottom') {
        return `polygon(0% 0%, 100% 0%, 100% ${botRight}%, 0% ${botLeft}%)`;
    }
    return `polygon(0% ${topLeft}%, 100% ${topRight}%, 100% ${botRight}%, 0% ${botLeft}%)`;
}

const REVEAL_CLASS_MAP: Record<WebtoonReveal, string> = {
    none: '',
    fade: styles.revealFade,
    'fade-up': styles.revealFadeUp,
    'zoom-in': styles.revealZoomIn,
    'clip-wipe': styles.revealClipWipe,
    'slide-left': styles.revealSlideLeft,
    'slide-right': styles.revealSlideRight,
};

/**
 * Single narrative beat inside `<WebtoonStrip>`, supporting vertical rhythm ("ma"),
 * S-curve left/right alignment, overlapping speed panels, angle-synced slanted cuts,
 * inter-panel gradient mood transitions, unclipped breakout slots, and Scroll-Driven reveals.
 */
export const WebtoonBeat: React.FC<WebtoonBeatProps> = ({
    spacing = 'normal',
    align = 'center',
    width = 'full',
    overlap = 0,
    frame = 'framed',
    slantAngle = 7,
    reveal = 'none',
    transition,
    breakout,
    minHeight = 340,
    aspectRatio,
    borderWidth = 3,
    borderColor = '#111111',
    background,
    label,
    className = '',
    style,
    children,
}) => {
    const resolvedSpacing = resolveSpacingCss(spacing);
    const safeOverlap = sanitizeNonNegative(overlap, 0);
    const safeBorder = sanitizeNonNegative(borderWidth, 3);
    const minHeightCss =
        typeof minHeight === 'number' ? `${sanitizeNonNegative(minHeight, 240)}px` : minHeight;
    const clipPath = buildSlantClipPath(frame, slantAngle);

    const wrapperStyle: React.CSSProperties = {
        marginTop: transition ? 0 : safeOverlap > 0 ? `-${safeOverlap}px` : resolvedSpacing.css,
    };

    const transitionHeight = transition
        ? transition.height !== undefined
            ? `${sanitizeNonNegative(transition.height, 220)}px`
            : resolvedSpacing.px > 0
              ? resolvedSpacing.css
              : '220px'
        : undefined;

    const justifyAlign =
        align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
    const beatWidthCss = resolveBeatWidth(width);

    const panelStyle: React.CSSProperties = {
        minHeight: minHeightCss,
        ...(aspectRatio !== undefined ? { aspectRatio: String(aspectRatio) } : {}),
        ...(background !== undefined ? { background } : {}),
        ...(frame === 'framed' || frame === 'inset'
            ? { border: `${safeBorder}px solid ${borderColor}` }
            : {}),
        ...(clipPath ? { clipPath, WebkitClipPath: clipPath } : {}),
        ...style,
    };

    return (
        <section
            className={styles.beatWrapper}
            style={wrapperStyle}
            aria-label={label}
            data-webtoon-beat="true"
            data-webtoon-spacing={typeof spacing === 'string' ? spacing : String(spacing)}
            data-webtoon-spacing-px={resolvedSpacing.px}
            data-webtoon-align={align}
            data-webtoon-frame={frame}
            data-webtoon-reveal={reveal}
        >
            {transition && (
                <div
                    className={styles.transitionBand}
                    data-webtoon-transition="true"
                    aria-hidden="true"
                    style={{
                        height: transitionHeight,
                        background: `linear-gradient(180deg, ${transition.from} 0%, ${transition.to} 100%)`,
                    }}
                />
            )}

            <div
                className={[
                    styles.beatFrameOuter,
                    frame === 'bleed' ? styles.frameBleed : '',
                    frame === 'framed' ? styles.frameFramed : '',
                    frame === 'inset' ? styles.frameInset : '',
                    clipPath ? styles.frameSlanted : '',
                    breakout ? styles.allowOverflow : '',
                ]
                    .filter(Boolean)
                    .join(' ')}
                style={{
                    justifyContent: justifyAlign,
                    ...(transition ? { background: transition.to } : {}),
                }}
            >
                <div className={styles.beatSlot} style={{ width: beatWidthCss }}>
                    <div
                        className={[styles.beatPanel, REVEAL_CLASS_MAP[reveal], className]
                            .filter(Boolean)
                            .join(' ')}
                        style={panelStyle}
                    >
                        {children}
                    </div>
                    {breakout && (
                        <div className={styles.beatBreakout} data-webtoon-breakout="true">
                            {breakout}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
WebtoonBeat.displayName = 'WebtoonBeat';

export type WebtoonLayerDepth = 'bg' | 'mid' | 'art' | 'foreground' | 'dialogue';

export interface WebtoonLayerProps {
    /** Stacking depth within a `<WebtoonBeat>`. @default 'art' */
    depth?: WebtoonLayerDepth;
    /**
     * Vertical scroll parallax factor (`-1` to `1`). Non-zero values drive native CSS
     * `animation-timeline: view()` shift so background, characters, and foreground glide independently.
     * @default 0
     */
    parallax?: number;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

const DEPTH_Z_INDEX: Record<WebtoonLayerDepth, number> = {
    bg: 1,
    mid: 2,
    art: 3,
    foreground: 4,
    dialogue: 5,
};

/**
 * Depth-separated layer inside `<WebtoonBeat>` supporting native CSS Scroll-Driven parallax.
 */
export const WebtoonLayer: React.FC<WebtoonLayerProps> = ({
    depth = 'art',
    parallax = 0,
    className = '',
    style,
    children,
}) => {
    const safeParallax = clamp(parallax, -1, 1, 0);
    const shiftPx = Math.round(safeParallax * 48);

    const layerStyle: React.CSSProperties & Record<`--${string}`, string | number> = {
        zIndex: DEPTH_Z_INDEX[depth],
        ...(shiftPx !== 0 ? { '--webtoon-parallax-shift': `${shiftPx}px` } : {}),
        ...style,
    };

    return (
        <div
            data-manga-layer={depth}
            data-webtoon-layer={depth}
            data-parallax={safeParallax}
            className={[
                styles.layer,
                depth === 'bg' ? styles.layerFill : '',
                shiftPx !== 0 ? styles.layerParallax : '',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            style={layerStyle}
        >
            {children}
        </div>
    );
};
WebtoonLayer.displayName = 'WebtoonLayer';

export interface WebtoonBridgeProps {
    /** Horizontal alignment inside the vertical gutter. @default 'center' */
    align?: 'start' | 'center' | 'end';
    /** Pulls the bridge element upward over the preceding beat (px). @default 0 */
    overlapTop?: number;
    /** Pulls the following beat upward under the bridge element (px). @default 0 */
    overlapBottom?: number;
    /** Writing mode for Japanese vertical monologues in Webtoon gutters. @default 'horizontal' */
    writingMode?: 'horizontal' | 'vertical';
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

/**
 * Places dialogue, vertical monologues, or sound effects across the vertical whitespace
 * between two `<WebtoonBeat>` panels.
 */
export const WebtoonBridge: React.FC<WebtoonBridgeProps> = ({
    align = 'center',
    overlapTop = 0,
    overlapBottom = 0,
    writingMode = 'horizontal',
    className = '',
    style,
    children,
}) => {
    const safeTop = sanitizeNonNegative(overlapTop, 0);
    const safeBottom = sanitizeNonNegative(overlapBottom, 0);
    const justify = align === 'start' ? 'flex-start' : align === 'end' ? 'flex-end' : 'center';

    const bridgeStyle: React.CSSProperties = {
        justifyContent: justify,
        marginTop: safeTop > 0 ? -safeTop : undefined,
        marginBottom: safeBottom > 0 ? -safeBottom : undefined,
        ...style,
    };

    return (
        <div
            data-webtoon-bridge="true"
            data-writing-mode={writingMode}
            className={[styles.bridge, className].filter(Boolean).join(' ')}
            style={bridgeStyle}
        >
            <div
                className={
                    writingMode === 'vertical' ? styles.bridgeVertical : styles.bridgeHorizontal
                }
            >
                {children}
            </div>
        </div>
    );
};
WebtoonBridge.displayName = 'WebtoonBridge';

export type StickyBackdropMotion = 'none' | 'zoom-in' | 'zoom-out' | 'darken';

export interface WebtoonStickySceneProps {
    /** Total scroll distance of the scene (e.g. `'180vh'` or `1100`). @default '180vh' */
    scrollLength?: number | string;
    /** Height of the sticky pinned viewport window. @default '78vh' */
    viewportHeight?: number | string;
    /** Pinned background element (sky, falling cityscape, character close-up) staying fixed while foreground beats pass over. */
    backdrop: React.ReactNode;
    /** Native CSS Scroll-Driven motion applied to the pinned backdrop. @default 'zoom-in' */
    backdropMotion?: StickyBackdropMotion;
    /** Optional spacing above this scene. @default 'normal' */
    spacing?: WebtoonSpacing | number;
    /** Accessible scene label. */
    label?: string;
    className?: string;
    style?: React.CSSProperties;
    /** Foreground dialogue bubbles, monologues, or cut-in beats that glide across the sticky backdrop. */
    children?: React.ReactNode;
}

const STICKY_MOTION_CLASS: Record<StickyBackdropMotion, string> = {
    none: '',
    'zoom-in': styles.stickyZoomIn,
    'zoom-out': styles.stickyZoomOut,
    darken: styles.stickyDarken,
};

/**
 * Web-native cinematic scrollytelling scene for Webtoons: pins an atmospheric backdrop
 * via `position: sticky` with CSS Scroll-Driven motion while foreground dialogue and cuts glide past.
 */
export const WebtoonStickyScene: React.FC<WebtoonStickySceneProps> = ({
    scrollLength = '180vh',
    viewportHeight = '78vh',
    backdrop,
    backdropMotion = 'zoom-in',
    spacing = 'normal',
    label = 'Sticky Webtoon scene',
    className = '',
    style,
    children,
}) => {
    const resolvedSpacing = resolveSpacingCss(spacing);
    const lengthCss = typeof scrollLength === 'number' ? `${scrollLength}px` : scrollLength;
    const viewportCss = typeof viewportHeight === 'number' ? `${viewportHeight}px` : viewportHeight;

    return (
        <section
            aria-label={label}
            data-webtoon-sticky-scene="true"
            data-backdrop-motion={backdropMotion}
            className={[styles.stickyScene, className].filter(Boolean).join(' ')}
            style={{
                marginTop: resolvedSpacing.css,
                minHeight: lengthCss,
                ...style,
            }}
        >
            <div className={styles.stickyBackdropPin} style={{ height: viewportCss }}>
                <div
                    className={[styles.stickyBackdropInner, STICKY_MOTION_CLASS[backdropMotion]]
                        .filter(Boolean)
                        .join(' ')}
                >
                    {backdrop}
                </div>
            </div>
            <div
                className={styles.stickyForeground}
                style={{ marginTop: `calc(${viewportCss} * -0.85)` }}
            >
                {children}
            </div>
        </section>
    );
};
WebtoonStickyScene.displayName = 'WebtoonStickyScene';

export type DialogueRailPattern =
    'zigzag-rtl' | 'zigzag-ltr' | 'cascade-right' | 'cascade-left' | 'center';

export interface WebtoonDialogueRailProps {
    /** S-curve placement pattern guiding the reader's eyes between beats. @default 'zigzag-rtl' */
    pattern?: DialogueRailPattern;
    /** Vertical spacing between stacked dialogue beats (px). @default 22 */
    gap?: number;
    /** Pulls the rail slightly upward onto the preceding panel (px). @default 0 */
    overlapTop?: number;
    /** Pulls the following panel upward toward the rail (px). @default 0 */
    overlapBottom?: number;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}

/**
 * Arranges consecutive Webtoon dialogue bubbles across vertical whitespace in a rhythmic
 * S-curve (`zigzag-rtl` / `zigzag-ltr` / `cascade`) without cluttering character art.
 */
export const WebtoonDialogueRail: React.FC<WebtoonDialogueRailProps> = ({
    pattern = 'zigzag-rtl',
    gap = 22,
    overlapTop = 0,
    overlapBottom = 0,
    className = '',
    style,
    children,
}) => {
    const items = React.Children.toArray(children).filter(Boolean);
    const safeGap = sanitizeNonNegative(gap, 22);
    const safeTop = sanitizeNonNegative(overlapTop, 0);
    const safeBottom = sanitizeNonNegative(overlapBottom, 0);

    const getAlignSelf = (idx: number): React.CSSProperties['alignSelf'] => {
        switch (pattern) {
            case 'zigzag-rtl':
                return idx % 2 === 0 ? 'flex-end' : 'flex-start';
            case 'zigzag-ltr':
                return idx % 2 === 0 ? 'flex-start' : 'flex-end';
            case 'cascade-right':
                return 'flex-end';
            case 'cascade-left':
                return 'flex-start';
            case 'center':
            default:
                return 'center';
        }
    };

    return (
        <div
            data-webtoon-dialogue-rail="true"
            data-rail-pattern={pattern}
            className={[styles.dialogueRail, className].filter(Boolean).join(' ')}
            style={{
                gap: safeGap,
                marginTop: safeTop > 0 ? -safeTop : undefined,
                marginBottom: safeBottom > 0 ? -safeBottom : undefined,
                ...style,
            }}
        >
            {items.map((item, idx) => (
                <div
                    key={idx}
                    className={styles.dialogueRailItem}
                    style={{ alignSelf: getAlignSelf(idx) }}
                >
                    {item}
                </div>
            ))}
        </div>
    );
};
WebtoonDialogueRail.displayName = 'WebtoonDialogueRail';
