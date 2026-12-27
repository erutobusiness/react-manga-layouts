import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { PageSide, ReadingDirection } from '../../core';
import {
    SpreadContext,
    SpreadPageSideContext,
    type ResponsivePageMode,
} from '../../context/MangaLayoutContext';
import { mergeRefs, sanitizeNonNegative, sanitizePositive } from '../../utils/validation';
import styles from './MangaSpread.module.css';

export type SpreadResponsiveMode = 'spread' | 'single' | 'stack' | 'auto';
export type SinglePageBehavior = 'scroll' | 'paged';

export interface MangaSpreadProps {
    /** Two `<MangaPage>` elements authored in reading order (page 1 = right in RTL, page 2 = left in RTL). */
    children: React.ReactNode;
    /** Reading direction for page order (`rtl` = right page first, `ltr` = left page first). @default 'rtl' */
    readingDirection?: ReadingDirection;
    /**
     * Responsive display mode:
     * - `'spread'`: always render 2 pages side-by-side
     * - `'single'`: render one page at a time (scroll or paged)
     * - `'stack'`: stack all panels vertically in strict reading order
     * - `'auto'`: switches `spread` -> `single` -> `stack` based on container width
     * @default 'auto'
     */
    responsive?: SpreadResponsiveMode;
    /** Container width threshold (px) below which `'auto'` switches from spread to single page. @default 760 */
    spreadBreakpoint?: number;
    /** Container width threshold (px) below which `'auto'` switches from single page to vertical panel stack. @default 480 */
    stackBreakpoint?: number;
    /** How pages are presented when narrowed to `'single'` mode. @default 'scroll' */
    singlePageBehavior?: SinglePageBehavior;
    /** Renders a realistic paper fold shadow along the center binding spine. @default true */
    spineShadow?: boolean;
    /** Renders physical layered book fore-edges (小口のページ束厚み) along left & right spread edges. @default false */
    bookEdge?: boolean;
    /** Optional gap between left and right pages in pixels. @default 0 */
    spineGap?: number;
    /**
     * Full-spread overlay layer spanning across the center spine (for double-page breakout characters,
     * dramatic titles, or wide speed-line bursts).
     */
    spreadOverlay?: React.ReactNode;
    /** Accessible spread label. */
    ariaLabel?: string;
    className?: string;
    style?: React.CSSProperties;
    /** Optional React 19 ref forwarded to the spread root container. */
    ref?: React.Ref<HTMLDivElement>;
}

export const MangaSpread: React.FC<MangaSpreadProps> = ({
    children,
    readingDirection = 'rtl',
    responsive = 'auto',
    spreadBreakpoint = 760,
    stackBreakpoint = 480,
    singlePageBehavior = 'scroll',
    spineShadow = true,
    bookEdge = false,
    spineGap = 0,
    spreadOverlay,
    ariaLabel = 'Manga double-page spread',
    className = '',
    style,
    ref,
}) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
    const [activeSinglePage, setActiveSinglePage] = useState(0);

    const safeSpreadBp = sanitizePositive(spreadBreakpoint, 320, 760);
    const safeStackBp = Math.min(safeSpreadBp - 40, sanitizePositive(stackBreakpoint, 160, 480));
    const safeSpineGap = sanitizeNonNegative(spineGap, 0);

    useEffect(() => {
        if (responsive !== 'auto') return;
        const el = containerRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;

        const update = (w: number) => {
            if (w > 0) setMeasuredWidth(w);
        };
        update(el.getBoundingClientRect().width);

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                update(entry.contentRect.width);
            }
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, [responsive]);

    const resolvedLayout: 'spread' | 'single' | 'stack' = useMemo(() => {
        if (responsive !== 'auto') return responsive;
        if (measuredWidth === null) return 'spread';
        if (measuredWidth <= safeStackBp) return 'stack';
        if (measuredWidth <= safeSpreadBp) return 'single';
        return 'spread';
    }, [responsive, measuredWidth, safeSpreadBp, safeStackBp]);

    const pages = React.Children.toArray(children).filter(React.isValidElement);
    const clampedPageIndex = Math.min(activeSinglePage, Math.max(0, pages.length - 1));

    const forcedPageMode: ResponsivePageMode = resolvedLayout === 'stack' ? 'stack' : 'page';

    const spreadContextValue = useMemo(
        () => ({
            readingDirection,
            forcedMode: forcedPageMode,
        }),
        [readingDirection, forcedPageMode],
    );

    const isTwoPageSpread = resolvedLayout === 'spread' && pages.length >= 2;

    const getPageSide = (index: number): PageSide => {
        if (!isTwoPageSpread) return 'single';
        if (readingDirection === 'rtl') {
            return index === 0 ? 'right' : 'left';
        }
        return index === 0 ? 'left' : 'right';
    };

    const showPagedNav =
        resolvedLayout === 'single' && singlePageBehavior === 'paged' && pages.length > 1;
    const visiblePages = showPagedNav
        ? [{ element: pages[clampedPageIndex], originalIndex: clampedPageIndex }]
        : pages.map((element, originalIndex) => ({ element, originalIndex }));

    const mergedSpreadRef = useMemo(() => mergeRefs(containerRef, ref), [ref]);

    return (
        <SpreadContext.Provider value={spreadContextValue}>
            <div
                ref={mergedSpreadRef}
                role="region"
                aria-label={ariaLabel}
                data-manga-spread="true"
                data-spread-mode={resolvedLayout}
                data-reading-direction={readingDirection}
                className={[styles.spreadRoot, className].filter(Boolean).join(' ')}
                style={style}
            >
                <div
                    className={[
                        styles.pagesContainer,
                        isTwoPageSpread ? styles.twoPageGrid : styles.verticalList,
                        bookEdge && isTwoPageSpread ? styles.bookEdge : '',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    style={
                        isTwoPageSpread
                            ? { columnGap: safeSpineGap }
                            : { rowGap: resolvedLayout === 'stack' ? 16 : 20 }
                    }
                >
                    {visiblePages.map(({ element, originalIndex }) => {
                        const side = getPageSide(originalIndex);
                        const slotStyle: React.CSSProperties | undefined = isTwoPageSpread
                            ? {
                                  gridColumn:
                                      readingDirection === 'rtl'
                                          ? originalIndex === 0
                                              ? 2
                                              : 1
                                          : originalIndex === 0
                                            ? 1
                                            : 2,
                                  gridRow: 1,
                              }
                            : undefined;

                        return (
                            <SpreadPageSideContext.Provider key={originalIndex} value={side}>
                                <div
                                    className={styles.pageSlot}
                                    data-spread-page-index={originalIndex + 1}
                                    data-spread-side={side}
                                    style={slotStyle}
                                >
                                    {element}
                                </div>
                            </SpreadPageSideContext.Provider>
                        );
                    })}

                    {isTwoPageSpread && spineShadow && (
                        <div
                            className={styles.spineShadow}
                            data-manga-layer="spine"
                            aria-hidden="true"
                        />
                    )}

                    {isTwoPageSpread && spreadOverlay && (
                        <div className={styles.spreadOverlay} data-manga-layer="spread-overlay">
                            {spreadOverlay}
                        </div>
                    )}
                </div>

                {showPagedNav && (
                    <div
                        className={styles.pagedControls}
                        role="toolbar"
                        aria-label="Page navigation"
                    >
                        <button
                            type="button"
                            className={styles.navButton}
                            onClick={() => setActiveSinglePage((i) => Math.max(0, i - 1))}
                            disabled={clampedPageIndex === 0}
                        >
                            {readingDirection === 'rtl' ? '前のページ' : 'Previous'}
                        </button>
                        <span className={styles.pageCounter} aria-live="polite">
                            {clampedPageIndex + 1} / {pages.length}
                        </span>
                        <button
                            type="button"
                            className={styles.navButton}
                            onClick={() =>
                                setActiveSinglePage((i) => Math.min(pages.length - 1, i + 1))
                            }
                            disabled={clampedPageIndex >= pages.length - 1}
                        >
                            {readingDirection === 'rtl' ? '次のページ' : 'Next'}
                        </button>
                    </div>
                )}
            </div>
        </SpreadContext.Provider>
    );
};
MangaSpread.displayName = 'MangaSpread';
