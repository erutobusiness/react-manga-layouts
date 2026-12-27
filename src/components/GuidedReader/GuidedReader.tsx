import React, { useCallback, useMemo, useState } from 'react';
import type { ComputedPageLayout } from '../../core';
import { MangaPage, type MangaPageProps } from '../MangaPage';
import { useKomaReader, type UseKomaReaderOptions } from './useKomaReader';
import styles from './GuidedReader.module.css';

export interface GuidedReaderProps
    extends Omit<MangaPageProps, 'responsive' | 'onLayoutComputed'>, UseKomaReaderOptions {
    /** Shows built-in previous/next/overview controls and panel progress indicator. @default true */
    showControls?: boolean;
    /** Clicking the page canvas advances to the next panel. @default true */
    clickToAdvance?: boolean;
    /** Dims surrounding panels gently when zoomed into an active panel. @default true */
    dimInactive?: boolean;
    /** Callback invoked whenever the focused panel changes. */
    onPanelChange?: (index: number, panelId: string | null) => void;
}

/**
 * Panel-by-panel Guided View reader built on top of `MangaPage`'s computed coordinates.
 * Smoothly zooms and pans across panels in Japanese RTL or Western LTR reading order with
 * full keyboard accessibility (`ArrowLeft` / `ArrowRight` / `Space` / `Escape`).
 */
export const GuidedReader: React.FC<GuidedReaderProps> = ({
    initialIndex = -1,
    maxZoom = 3.2,
    fillRatio = 0.84,
    loop = false,
    showControls = true,
    clickToAdvance = true,
    dimInactive = true,
    onPanelChange,
    readingDirection = 'rtl',
    className = '',
    style,
    ref,
    ...pageProps
}) => {
    const [computedLayout, setComputedLayout] = useState<ComputedPageLayout | null>(null);

    const panels = useMemo(() => computedLayout?.panels ?? [], [computedLayout]);
    const reader = useKomaReader(panels, {
        initialIndex,
        readingDirection,
        maxZoom,
        fillRatio,
        loop,
    });

    const handleLayoutComputed = useCallback((layout: ComputedPageLayout) => {
        setComputedLayout((prev) => (prev === layout ? prev : layout));
    }, []);

    const notifyChange = useCallback(
        (nextIndex: number) => {
            const targetId = nextIndex >= 0 ? (panels[nextIndex]?.id ?? null) : null;
            onPanelChange?.(nextIndex, targetId);
        },
        [panels, onPanelChange],
    );

    const handleNext = useCallback(() => {
        const nextIdx =
            reader.activeIndex < reader.totalPanels - 1
                ? reader.activeIndex + 1
                : loop
                  ? -1
                  : reader.activeIndex;
        reader.next();
        notifyChange(nextIdx);
    }, [reader, loop, notifyChange]);

    const handlePrev = useCallback(() => {
        const prevIdx =
            reader.activeIndex > -1 ? reader.activeIndex - 1 : loop ? reader.totalPanels - 1 : -1;
        reader.prev();
        notifyChange(prevIdx);
    }, [reader, loop, notifyChange]);

    const handleOverview = useCallback(() => {
        reader.showOverview();
        notifyChange(-1);
    }, [reader, notifyChange]);

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
            const isNextKey =
                (readingDirection === 'rtl' && event.key === 'ArrowLeft') ||
                (readingDirection === 'ltr' && event.key === 'ArrowRight') ||
                event.key === ' ' ||
                event.key === 'Enter';
            const isPrevKey =
                (readingDirection === 'rtl' && event.key === 'ArrowRight') ||
                (readingDirection === 'ltr' && event.key === 'ArrowLeft');

            if (isNextKey) {
                event.preventDefault();
                handleNext();
            } else if (isPrevKey) {
                event.preventDefault();
                handlePrev();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                handleOverview();
            }
        },
        [readingDirection, handleNext, handlePrev, handleOverview],
    );

    const spotlightStyle =
        dimInactive && reader.activePanel && reader.activePanel.polygon.length >= 3
            ? (() => {
                  const w = computedLayout?.width ?? 600;
                  const h = computedLayout?.height ?? 847;
                  const ring = [...reader.activePanel.polygon, reader.activePanel.polygon[0]]
                      .map(
                          (p) =>
                              `${((p.x / w) * 100).toFixed(2)}% ${((p.y / h) * 100).toFixed(2)}%`,
                      )
                      .join(', ');
                  return {
                      clipPath: `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${ring})`,
                  };
              })()
            : undefined;

    return (
        <div
            ref={ref}
            className={[styles.readerRoot, className].filter(Boolean).join(' ')}
            style={style}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            role="region"
            aria-label={pageProps.ariaLabel ?? 'Guided manga panel reader'}
            data-guided-reader="true"
            data-active-index={reader.activeIndex}
            data-active-panel={reader.activePanel?.id ?? 'overview'}
        >
            <div
                className={styles.viewport}
                onClick={clickToAdvance ? handleNext : undefined}
                data-guided-viewport="true"
            >
                <div
                    className={styles.stage}
                    data-guided-stage="true"
                    style={{ transform: reader.transform.cssTransform }}
                >
                    <MangaPage
                        {...pageProps}
                        readingDirection={readingDirection}
                        responsive="page"
                        onLayoutComputed={handleLayoutComputed}
                    />
                    {dimInactive && reader.activePanel && (
                        <div
                            className={styles.dimOverlay}
                            style={spotlightStyle}
                            aria-hidden="true"
                        />
                    )}
                </div>
            </div>

            {showControls && (
                <div className={styles.controls} role="toolbar" aria-label="Guided panel controls">
                    <button
                        type="button"
                        className={styles.controlButton}
                        onClick={handlePrev}
                        disabled={!reader.canPrev}
                        data-guided-prev="true"
                    >
                        {readingDirection === 'rtl' ? '前のコマ' : 'Prev'}
                    </button>

                    <button
                        type="button"
                        className={styles.controlButton}
                        onClick={handleOverview}
                        disabled={reader.isOverview}
                        data-guided-overview="true"
                    >
                        {readingDirection === 'rtl' ? 'ページ全体' : 'Overview'}
                    </button>

                    <span className={styles.status} aria-live="polite" data-guided-status="true">
                        {reader.isOverview
                            ? `Overview (${reader.totalPanels})`
                            : `${reader.activeIndex + 1} / ${reader.totalPanels}${
                                  reader.activePanel?.label ? ` — ${reader.activePanel.label}` : ''
                              }`}
                    </span>

                    <button
                        type="button"
                        className={styles.controlButton}
                        onClick={handleNext}
                        disabled={!reader.canNext}
                        data-guided-next="true"
                    >
                        {readingDirection === 'rtl' ? '次のコマ' : 'Next'}
                    </button>
                </div>
            )}
        </div>
    );
};
GuidedReader.displayName = 'GuidedReader';
