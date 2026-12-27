import React from 'react';
import { clamp, sanitizeNonNegative } from '../../utils/validation';
import styles from './Webtoon.module.css';

export type WebtoonSpacing = 'none' | 'tight' | 'normal' | 'pause' | 'scene' | 'cliffhanger';

export type WebtoonFrameStyle =
    'framed' | 'bleed' | 'inset' | 'slanted-top' | 'slanted-bottom' | 'slanted-both';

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
     * - `'none'`: 0px (seamless stitched frames)
     * - `'tight'`: ~72px (fast dialogue / rapid action)
     * - `'normal'`: ~150px (standard narrative beat)
     * - `'pause'`: ~260px (silence / emotional breath)
     * - `'scene'`: ~420px (scene cut / time jump)
     * - `'cliffhanger'`: ~600px (dramatic drop before climax reveal)
     * Or pass an explicit pixel number.
     * @default 'normal'
     */
    spacing?: WebtoonSpacing | number;
    /** Panel framing treatment. @default 'framed' */
    frame?: WebtoonFrameStyle;
    /**
     * Native CSS Scroll-Driven Animation (`animation-timeline: view()`) entrance effect.
     * Automatically degrades cleanly to static display when unsupported or under `prefers-reduced-motion`.
     * @default 'none'
     */
    reveal?: WebtoonReveal;
    /** Optional inter-panel gradient transition band preceding this beat (e.g. white -> black flashback). */
    transition?: WebtoonTransitionSpec;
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

const SLANT_CLIPS: Partial<Record<WebtoonFrameStyle, string>> = {
    'slanted-top': 'polygon(0% 8%, 100% 0%, 100% 100%, 0% 100%)',
    'slanted-bottom': 'polygon(0% 0%, 100% 0%, 100% 92%, 0% 100%)',
    'slanted-both': 'polygon(0% 7%, 100% 0%, 100% 93%, 0% 100%)',
};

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
 * Single narrative beat inside `<WebtoonStrip>`, controlling scroll pacing ("ma"),
 * frame geometry, inter-panel gradient mood transitions, and Scroll-Driven reveal animations.
 */
export const WebtoonBeat: React.FC<WebtoonBeatProps> = ({
    spacing = 'normal',
    frame = 'framed',
    reveal = 'none',
    transition,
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
    const safeBorder = sanitizeNonNegative(borderWidth, 3);
    const minHeightCss =
        typeof minHeight === 'number' ? `${sanitizeNonNegative(minHeight, 240)}px` : minHeight;
    const clipPath = SLANT_CLIPS[frame];

    const wrapperStyle: React.CSSProperties = {
        marginTop: transition ? 0 : resolvedSpacing.css,
    };

    const transitionHeight = transition
        ? transition.height !== undefined
            ? `${sanitizeNonNegative(transition.height, 220)}px`
            : resolvedSpacing.px > 0
              ? resolvedSpacing.css
              : '220px'
        : undefined;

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
                ]
                    .filter(Boolean)
                    .join(' ')}
                style={transition ? { background: transition.to } : undefined}
            >
                <div
                    className={[styles.beatPanel, REVEAL_CLASS_MAP[reveal], className]
                        .filter(Boolean)
                        .join(' ')}
                    style={panelStyle}
                >
                    {children}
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
