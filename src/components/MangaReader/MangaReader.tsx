import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LayoutNode, PaperTexture, ReadingDirection } from '../../core';
import { MangaPage, type MangaPageProps } from '../MangaPage';
import { MangaSpread } from '../MangaSpread';
import { GuidedReader } from '../GuidedReader';
import { WebtoonStrip } from '../Webtoon';
import { mergeRefs, sanitizePositive } from '../../utils/validation';
import styles from './MangaReader.module.css';

export type ReaderViewMode = 'spread' | 'single' | 'vertical' | 'guided';
export type PageTurnStyle = 'flip' | 'slide' | 'fade' | 'none';

export interface MangaReaderPage {
    id: string;
    title?: string;
    /** Declarative `<MangaPage>` element (used directly in spread/single/vertical modes). */
    element?: React.ReactNode;
    /** Data-driven layout tree (enables seamless switching across all 4 modes including Guided View). */
    layout?: LayoutNode;
    /** Panel content map keyed by panel `id` when `layout` is provided. */
    panels?: Readonly<Record<string, React.ReactNode>>;
    /** Additional `<MangaPage>` props when rendering from `layout` + `panels`. */
    pageProps?: Omit<MangaPageProps, 'layout' | 'panels' | 'children'>;
}

export interface MangaReaderProps {
    /** Ordered sequence of manga pages (index 0 = Page 1). */
    pages: readonly MangaReaderPage[];
    /** Initial viewing mode (`spread` | `single` | `vertical` | `guided`). @default 'spread' */
    initialMode?: ReaderViewMode;
    /** Initial 0-based page index. @default 0 */
    initialPage?: number;
    /** Reading direction (`rtl` for Japanese manga, `ltr` for Western comics). @default 'rtl' */
    readingDirection?: ReadingDirection;
    /** Page turn transition style (`flip` | `slide` | `fade` | `none`). @default 'flip' */
    pageTurnStyle?: PageTurnStyle;
    /** Initial print paper texture (`none` | `magazine` | `tankobon` | `vellum` | `newsprint` | `halftone`). @default 'tankobon' */
    paperTexture?: PaperTexture;
    /** Show realistic binding spine shadow on spreads. @default true */
    spineShadow?: boolean;
    /** Show layered physical book fore-edges on spreads. @default true */
    bookEdge?: boolean;
    /** Render integrated reader toolbar (mode switcher, texture selector, scrubber). @default true */
    showToolbar?: boolean;
    /** Allow clicking left/right stage edges to turn pages in spread/single modes. @default true */
    clickZones?: boolean;
    /**
     * Container width threshold (px) below which `spread` mode automatically adapts to
     * full-width single-page stepping so mobile screens stay legible. Set `0` to disable.
     * @default 640
     */
    spreadBreakpoint?: number;
    /** Optional reader title shown in the toolbar header. */
    title?: string;
    /** Callback invoked whenever the current page changes. */
    onPageChange?: (pageIndex: number) => void;
    /** Callback invoked whenever the viewing mode changes. */
    onModeChange?: (mode: ReaderViewMode) => void;
    className?: string;
    style?: React.CSSProperties;
    /** Optional React 19 ref forwarded to the reader root container. */
    ref?: React.Ref<HTMLDivElement>;
}

const MODE_LABELS: Record<ReaderViewMode, string> = {
    spread: '見開き',
    single: '単ページ',
    vertical: '縦読み',
    guided: 'コマ送り',
};

const TEXTURE_LABELS: Record<PaperTexture, string> = {
    none: 'デジタル白',
    magazine: '雑誌ざら紙',
    tankobon: '単行本紙',
    vellum: '原稿ケント',
    newsprint: 'ヴィンテージ',
    halftone: '網点地紋',
};

/**
 * Unified all-in-one Japanese manga & Webtoon reader supporting live switching between
 * 3D page-turn double spreads, single-page reading, continuous vertical Webtoon scroll,
 * and panel-by-panel Guided View while preserving the reader's current page and paper texture.
 */
export const MangaReader: React.FC<MangaReaderProps> = ({
    pages,
    initialMode = 'spread',
    initialPage = 0,
    readingDirection = 'rtl',
    pageTurnStyle = 'flip',
    paperTexture: initialTexture = 'tankobon',
    spineShadow = true,
    bookEdge = true,
    showToolbar = true,
    clickZones = true,
    spreadBreakpoint = 640,
    title,
    onPageChange,
    onModeChange,
    className = '',
    style,
    ref,
}) => {
    const totalPages = pages.length;
    const [mode, setMode] = useState<ReaderViewMode>(initialMode);
    const [pageIndex, setPageIndex] = useState(() =>
        Math.max(0, Math.min(initialPage, Math.max(0, totalPages - 1))),
    );
    const [texture, setTexture] = useState<PaperTexture>(initialTexture);
    const [turnDirection, setTurnDirection] = useState<'forward' | 'backward'>('forward');
    const [turnTick, setTurnTick] = useState(0);
    const [readerWidth, setReaderWidth] = useState<number | null>(null);
    const shellRef = useRef<HTMLDivElement | null>(null);
    const pointerStartX = useRef<number | null>(null);

    const safeSpreadBreakpoint =
        spreadBreakpoint <= 0 ? 0 : sanitizePositive(spreadBreakpoint, 320, 640);

    useEffect(() => {
        const el = shellRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const update = (w: number) => {
            if (w > 0) setReaderWidth(w);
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

    const effectiveMode: ReaderViewMode =
        mode === 'spread' &&
        safeSpreadBreakpoint > 0 &&
        readerWidth !== null &&
        readerWidth < safeSpreadBreakpoint
            ? 'single'
            : mode;

    const safeIndex = totalPages === 0 ? 0 : Math.min(pageIndex, totalPages - 1);
    const stepSize = effectiveMode === 'spread' ? 2 : 1;

    const normalizedSpreadStart = useMemo(() => {
        if (effectiveMode !== 'spread') return safeIndex;
        return safeIndex - (safeIndex % 2);
    }, [effectiveMode, safeIndex]);

    const goToPage = useCallback(
        (target: number, dir: 'forward' | 'backward' = 'forward') => {
            if (totalPages === 0) return;
            const clamped = Math.max(0, Math.min(target, totalPages - 1));
            const aligned = effectiveMode === 'spread' ? clamped - (clamped % 2) : clamped;
            if (aligned === safeIndex && effectiveMode !== 'spread') return;
            setTurnDirection(dir);
            setTurnTick((t) => t + 1);
            setPageIndex(aligned);
            onPageChange?.(aligned);
        },
        [totalPages, effectiveMode, safeIndex, onPageChange],
    );

    const canNext =
        effectiveMode === 'spread'
            ? normalizedSpreadStart + 2 < totalPages
            : safeIndex + 1 < totalPages;
    const canPrev = effectiveMode === 'spread' ? normalizedSpreadStart > 0 : safeIndex > 0;

    const handleNext = useCallback(() => {
        if (!canNext) return;
        goToPage(normalizedSpreadStart + stepSize, 'forward');
    }, [canNext, goToPage, normalizedSpreadStart, stepSize]);

    const handlePrev = useCallback(() => {
        if (!canPrev) return;
        goToPage(normalizedSpreadStart - stepSize, 'backward');
    }, [canPrev, goToPage, normalizedSpreadStart, stepSize]);

    const handleModeChange = useCallback(
        (nextMode: ReaderViewMode) => {
            setMode(nextMode);
            onModeChange?.(nextMode);
        },
        [onModeChange],
    );

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (mode === 'vertical' || mode === 'guided') return;
            const isNext =
                (readingDirection === 'rtl' && event.key === 'ArrowLeft') ||
                (readingDirection === 'ltr' && event.key === 'ArrowRight');
            const isPrev =
                (readingDirection === 'rtl' && event.key === 'ArrowRight') ||
                (readingDirection === 'ltr' && event.key === 'ArrowLeft');
            if (isNext) {
                event.preventDefault();
                handleNext();
            } else if (isPrev) {
                event.preventDefault();
                handlePrev();
            } else if (event.key === 'Home') {
                event.preventDefault();
                goToPage(0, 'backward');
            } else if (event.key === 'End') {
                event.preventDefault();
                goToPage(totalPages - 1, 'forward');
            }
        },
        [mode, readingDirection, handleNext, handlePrev, goToPage, totalPages],
    );

    const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        pointerStartX.current = e.clientX;
    }, []);

    const handlePointerUp = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (pointerStartX.current === null || mode === 'vertical' || mode === 'guided') return;
            const deltaX = e.clientX - pointerStartX.current;
            pointerStartX.current = null;
            if (Math.abs(deltaX) < 48) return;
            // Swipe right in RTL goes to next page (flipping page right-to-left)
            const swipedForward = readingDirection === 'rtl' ? deltaX > 0 : deltaX < 0;
            if (swipedForward) handleNext();
            else handlePrev();
        },
        [mode, readingDirection, handleNext, handlePrev],
    );

    const renderPageElement = (pageItem: MangaReaderPage, index: number) => {
        if (pageItem.element) {
            if (React.isValidElement(pageItem.element) && pageItem.element.type === MangaPage) {
                return React.cloneElement(pageItem.element as React.ReactElement<MangaPageProps>, {
                    paperTexture: texture,
                    readingDirection,
                });
            }
            return pageItem.element;
        }
        return (
            <MangaPage
                format="b5"
                readingDirection={readingDirection}
                paperTexture={texture}
                ariaLabel={pageItem.title ?? `Page ${index + 1}`}
                {...pageItem.pageProps}
                layout={pageItem.layout}
                panels={pageItem.panels}
            />
        );
    };

    const turnAnimClass = useMemo(() => {
        if (turnTick === 0 || pageTurnStyle === 'none') return '';
        if (pageTurnStyle === 'fade') return styles.turnFade;
        if (pageTurnStyle === 'slide') {
            const forwardRightToLeft = readingDirection === 'rtl';
            const moveRight =
                (turnDirection === 'forward' && forwardRightToLeft) ||
                (turnDirection === 'backward' && !forwardRightToLeft);
            return moveRight ? styles.turnSlideFromLeft : styles.turnSlideFromRight;
        }
        // 3D book page flip
        return turnDirection === 'forward' ? styles.turnFlipForward : styles.turnFlipBackward;
    }, [turnTick, pageTurnStyle, turnDirection, readingDirection]);

    const currentPageLabel = useMemo(() => {
        if (totalPages === 0) return '0 / 0';
        if (effectiveMode === 'spread') {
            const start = normalizedSpreadStart + 1;
            const end = Math.min(totalPages, start + 1);
            return start === end
                ? `P.${start} / ${totalPages}`
                : `P.${start}–${end} / ${totalPages}`;
        }
        if (effectiveMode === 'vertical') {
            return `全 ${totalPages} ページ（縦読み）`;
        }
        return `P.${safeIndex + 1} / ${totalPages}`;
    }, [totalPages, effectiveMode, normalizedSpreadStart, safeIndex]);

    const currentItem = pages[safeIndex];
    const spreadPair = pages.slice(normalizedSpreadStart, normalizedSpreadStart + 2);
    const mergedShellRef = useMemo(() => mergeRefs(shellRef, ref), [ref]);

    return (
        <div
            ref={mergedShellRef}
            className={[styles.readerShell, className].filter(Boolean).join(' ')}
            style={style}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            role="region"
            aria-label={title ?? 'Integrated manga reader'}
            data-manga-reader="true"
            data-reader-mode={mode}
            data-reader-effective-mode={effectiveMode}
            data-reader-page={safeIndex + 1}
            data-reader-texture={texture}
            data-reading-direction={readingDirection}
        >
            {showToolbar && (
                <header className={styles.toolbar} role="toolbar" aria-label="Reader controls">
                    <div className={styles.toolbarLeft}>
                        {title && <span className={styles.readerTitle}>{title}</span>}
                        <span className={styles.directionPill}>
                            {readingDirection === 'rtl' ? '右開き RTL' : '左開き LTR'}
                        </span>
                    </div>

                    <div className={styles.modeGroup} role="group" aria-label="View mode">
                        {(['spread', 'single', 'vertical', 'guided'] as ReaderViewMode[]).map(
                            (m) => (
                                <button
                                    key={m}
                                    type="button"
                                    data-reader-mode-btn={m}
                                    aria-pressed={mode === m}
                                    className={[
                                        styles.modeButton,
                                        mode === m ? styles.modeButtonActive : '',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                    onClick={() => handleModeChange(m)}
                                >
                                    {MODE_LABELS[m]}
                                </button>
                            ),
                        )}
                    </div>

                    <label className={styles.textureSelectWrap}>
                        <span className={styles.srOnly}>Paper texture</span>
                        <select
                            aria-label="紙質"
                            data-reader-texture-select="true"
                            value={texture}
                            onChange={(e) => setTexture(e.target.value as PaperTexture)}
                            className={styles.textureSelect}
                        >
                            {(Object.keys(TEXTURE_LABELS) as PaperTexture[]).map((k) => (
                                <option key={k} value={k}>
                                    紙質: {TEXTURE_LABELS[k]}
                                </option>
                            ))}
                        </select>
                    </label>
                </header>
            )}

            {/* Main reading viewport */}
            <div
                className={styles.viewport}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
            >
                {effectiveMode === 'spread' && spreadPair.length > 0 && (
                    <div className={styles.stagePerspective}>
                        <div
                            key={`spread-${normalizedSpreadStart}-${turnTick}`}
                            className={[styles.spreadStage, turnAnimClass]
                                .filter(Boolean)
                                .join(' ')}
                        >
                            <MangaSpread
                                readingDirection={readingDirection}
                                responsive={spreadPair.length === 1 ? 'single' : 'spread'}
                                spineShadow={spineShadow}
                                bookEdge={bookEdge}
                            >
                                {spreadPair.map((p, i) => (
                                    <React.Fragment key={p.id}>
                                        {renderPageElement(p, normalizedSpreadStart + i)}
                                    </React.Fragment>
                                ))}
                            </MangaSpread>
                        </div>
                    </div>
                )}

                {effectiveMode === 'single' && currentItem && (
                    <div className={styles.stagePerspective}>
                        <div
                            key={`single-${safeIndex}-${turnTick}`}
                            className={[styles.singleStage, turnAnimClass]
                                .filter(Boolean)
                                .join(' ')}
                        >
                            {renderPageElement(currentItem, safeIndex)}
                        </div>
                    </div>
                )}

                {effectiveMode === 'vertical' && (
                    <div className={styles.verticalStage} data-reader-vertical="true">
                        <WebtoonStrip
                            maxWidth={620}
                            theme="dark"
                            progressBar
                            optimizeOffscreen={false}
                        >
                            {pages.map((p, idx) => (
                                <div key={p.id} className={styles.verticalPageWrap}>
                                    {renderPageElement(p, idx)}
                                </div>
                            ))}
                        </WebtoonStrip>
                    </div>
                )}

                {effectiveMode === 'guided' && currentItem && (
                    <div className={styles.guidedStage} data-reader-guided="true">
                        {currentItem.layout ? (
                            <GuidedReader
                                format="b5"
                                readingDirection={readingDirection}
                                paperTexture={texture}
                                {...currentItem.pageProps}
                                layout={currentItem.layout}
                                panels={currentItem.panels}
                            />
                        ) : (
                            renderPageElement(currentItem, safeIndex)
                        )}
                    </div>
                )}

                {/* Edge click turn zones for paged modes */}
                {clickZones &&
                    (effectiveMode === 'spread' || effectiveMode === 'single') &&
                    totalPages > 1 && (
                        <>
                            <button
                                type="button"
                                className={`${styles.clickZone} ${styles.clickZoneLeft}`}
                                aria-label={
                                    readingDirection === 'rtl' ? '次のページへ' : '前のページへ'
                                }
                                onClick={readingDirection === 'rtl' ? handleNext : handlePrev}
                                disabled={readingDirection === 'rtl' ? !canNext : !canPrev}
                            />
                            <button
                                type="button"
                                className={`${styles.clickZone} ${styles.clickZoneRight}`}
                                aria-label={
                                    readingDirection === 'rtl' ? '前のページへ' : '次のページへ'
                                }
                                onClick={readingDirection === 'rtl' ? handlePrev : handleNext}
                                disabled={readingDirection === 'rtl' ? !canPrev : !canNext}
                            />
                        </>
                    )}
            </div>

            {showToolbar && mode !== 'vertical' && totalPages > 1 && (
                <footer className={styles.footerBar}>
                    <button
                        type="button"
                        className={styles.pageButton}
                        data-reader-prev="true"
                        onClick={handlePrev}
                        disabled={!canPrev}
                    >
                        {readingDirection === 'rtl' ? '前のページ →' : '← Prev'}
                    </button>

                    <div className={styles.scrubberWrap}>
                        <input
                            type="range"
                            aria-label="ページ位置"
                            min={0}
                            max={Math.max(0, totalPages - 1)}
                            value={safeIndex}
                            dir={readingDirection}
                            onChange={(e) => {
                                const next = Number(e.target.value);
                                goToPage(next, next >= safeIndex ? 'forward' : 'backward');
                            }}
                            className={styles.scrubber}
                        />
                        <span
                            className={styles.pageIndicator}
                            aria-live="polite"
                            data-reader-status="true"
                        >
                            {currentPageLabel}
                        </span>
                    </div>

                    <button
                        type="button"
                        className={styles.pageButton}
                        data-reader-next="true"
                        onClick={handleNext}
                        disabled={!canNext}
                    >
                        {readingDirection === 'rtl' ? '← 次のページ' : 'Next →'}
                    </button>
                </footer>
            )}
        </div>
    );
};
MangaReader.displayName = 'MangaReader';
