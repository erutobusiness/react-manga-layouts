import React from 'react';
import { sanitizePositive } from '../../utils/validation';
import styles from './Webtoon.module.css';

export type WebtoonTheme = 'light' | 'dark' | 'noir';

export interface WebtoonStripProps {
    /** Maximum strip width in px or CSS length. @default 720 */
    maxWidth?: number | string;
    /** Preset backdrop theme (`light`, `dark`, `noir`). @default 'light' */
    theme?: WebtoonTheme;
    /** Explicit strip background color or gradient (overrides `theme`). */
    background?: string;
    /** Displays a CSS Scroll-Driven (`animation-timeline: scroll()`) reading progress bar at the top. @default false */
    progressBar?: boolean;
    /** Accent color for the scroll progress bar. @default '#ef4444' */
    progressColor?: string;
    /** Enables `content-visibility: auto` on child beats for smooth long episodes. @default true */
    optimizeOffscreen?: boolean;
    /** Accessible region label. */
    ariaLabel?: string;
    className?: string;
    style?: React.CSSProperties;
    /** Optional React 19 ref forwarded to the strip container. */
    ref?: React.Ref<HTMLDivElement>;
    children?: React.ReactNode;
}

const THEME_BG: Record<WebtoonTheme, string> = {
    light: '#ffffff',
    dark: '#0f172a',
    noir: '#000000',
};

const THEME_TEXT: Record<WebtoonTheme, string> = {
    light: '#111111',
    dark: '#f8fafc',
    noir: '#f8fafc',
};

/**
 * Vertical-scroll Webtoon episode container supporting container-proportional vertical pacing,
 * CSS Scroll-Driven reading progress, and offscreen rendering optimization.
 */
export const WebtoonStrip: React.FC<WebtoonStripProps> = ({
    maxWidth = 720,
    theme = 'light',
    background,
    progressBar = false,
    progressColor = '#ef4444',
    optimizeOffscreen = true,
    ariaLabel = 'Webtoon vertical strip',
    className = '',
    style,
    ref,
    children,
}) => {
    const resolvedMaxWidth =
        typeof maxWidth === 'number' ? `${sanitizePositive(maxWidth, 240, 720)}px` : maxWidth;
    const bg = background ?? THEME_BG[theme];

    const stripStyle: React.CSSProperties & Record<`--${string}`, string> = {
        maxWidth: resolvedMaxWidth,
        background: bg,
        color: THEME_TEXT[theme],
        '--webtoon-progress-color': progressColor,
        '--manga-paper': bg,
        '--manga-ink': THEME_TEXT[theme],
        ...style,
    };

    return (
        <div
            ref={ref}
            role="region"
            aria-label={ariaLabel}
            data-webtoon-strip="true"
            data-webtoon-theme={theme}
            data-optimize-offscreen={optimizeOffscreen ? 'true' : 'false'}
            className={[styles.strip, optimizeOffscreen ? styles.optimizeOffscreen : '', className]
                .filter(Boolean)
                .join(' ')}
            style={stripStyle}
        >
            {progressBar && (
                <div
                    className={styles.progressTrack}
                    aria-hidden="true"
                    data-webtoon-progress="true"
                >
                    <div className={styles.progressFill} />
                </div>
            )}
            <div className={styles.stripFlow}>{children}</div>
        </div>
    );
};
WebtoonStrip.displayName = 'WebtoonStrip';
