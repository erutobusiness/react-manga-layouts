import { useCallback, useMemo, useState } from 'react';
import type { ComputedPanel, ReadingDirection } from '../../core';
import { clamp } from '../../utils/validation';

export interface UseKomaReaderOptions {
    /** Initial active panel index (`-1` shows the full page overview). @default -1 */
    initialIndex?: number;
    /** Reading direction used to map keyboard navigation. @default 'rtl' */
    readingDirection?: ReadingDirection;
    /** Maximum zoom magnification when focusing on a small panel. @default 3.2 */
    maxZoom?: number;
    /** Target fill fraction of the viewport when zoomed into a panel (`0.5..0.96`). @default 0.84 */
    fillRatio?: number;
    /** Wraps from last panel back to overview/first panel. @default false */
    loop?: boolean;
}

export interface KomaViewportTransform {
    scale: number;
    /** Horizontal translation percentage relative to page width */
    translateXPercent: number;
    /** Vertical translation percentage relative to page height */
    translateYPercent: number;
    cssTransform: string;
}

export interface UseKomaReaderResult {
    /** `-1` for page overview, or `0..panels.length - 1` */
    activeIndex: number;
    activePanel: ComputedPanel | null;
    totalPanels: number;
    isOverview: boolean;
    canNext: boolean;
    canPrev: boolean;
    transform: KomaViewportTransform;
    next: () => void;
    prev: () => void;
    goTo: (index: number) => void;
    showOverview: () => void;
    readingDirection: ReadingDirection;
}

export function computePanelFocusTransform(
    panel: ComputedPanel | null,
    maxZoom = 3.2,
    fillRatio = 0.84,
): KomaViewportTransform {
    if (!panel) {
        return {
            scale: 1,
            translateXPercent: 0,
            translateYPercent: 0,
            cssTransform: 'translate(0%, 0%) scale(1)',
        };
    }

    const safeFill = clamp(fillRatio, 0.5, 0.96, 0.84);
    const safeMaxZoom = clamp(maxZoom, 1, 5, 3.2);
    const bw = Math.max(panel.boundsPercent.width, 8);
    const bh = Math.max(panel.boundsPercent.height, 8);

    const rawScale = Math.min((safeFill * 100) / bw, (safeFill * 100) / bh);
    const zoom = clamp(rawScale, 1, safeMaxZoom, 1);

    const cx = panel.boundsPercent.x + panel.boundsPercent.width / 2;
    const cy = panel.boundsPercent.y + panel.boundsPercent.height / 2;

    // With transform-origin: 50% 50%, translating by (50 - cx, 50 - cy) after scaling
    // centers the panel cleanly; clamp so we don't expose excessive void outside the page.
    const maxShift = ((zoom - 1) / (2 * zoom)) * 100;
    const tx = clamp((50 - cx) * zoom, -maxShift * zoom, maxShift * zoom, 0);
    const ty = clamp((50 - cy) * zoom, -maxShift * zoom, maxShift * zoom, 0);

    const rTx = Number(tx.toFixed(2));
    const rTy = Number(ty.toFixed(2));
    const rScale = Number(zoom.toFixed(3));

    return {
        scale: rScale,
        translateXPercent: rTx,
        translateYPercent: rTy,
        cssTransform: `translate(${rTx}%, ${rTy}%) scale(${rScale})`,
    };
}

export function useKomaReader(
    panels: readonly ComputedPanel[],
    options: UseKomaReaderOptions = {},
): UseKomaReaderResult {
    const {
        initialIndex = -1,
        readingDirection = 'rtl',
        maxZoom = 3.2,
        fillRatio = 0.84,
        loop = false,
    } = options;

    const totalPanels = panels.length;
    const [rawIndex, setRawIndex] = useState<number>(() =>
        initialIndex < 0 ? -1 : Math.min(initialIndex, Math.max(0, totalPanels - 1)),
    );

    const activeIndex =
        totalPanels === 0 ? -1 : rawIndex >= totalPanels ? totalPanels - 1 : rawIndex;

    const activePanel = activeIndex >= 0 ? (panels[activeIndex] ?? null) : null;
    const isOverview = activeIndex < 0;

    const canNext = totalPanels > 0 && (loop || activeIndex < totalPanels - 1);
    const canPrev = totalPanels > 0 && (loop || activeIndex > -1);

    const next = useCallback(() => {
        setRawIndex((curr) => {
            if (totalPanels === 0) return -1;
            if (curr < totalPanels - 1) return curr + 1;
            return loop ? -1 : curr;
        });
    }, [totalPanels, loop]);

    const prev = useCallback(() => {
        setRawIndex((curr) => {
            if (totalPanels === 0) return -1;
            if (curr > -1) return curr - 1;
            return loop ? totalPanels - 1 : -1;
        });
    }, [totalPanels, loop]);

    const goTo = useCallback(
        (index: number) => {
            if (index < 0 || totalPanels === 0) {
                setRawIndex(-1);
                return;
            }
            setRawIndex(Math.min(index, totalPanels - 1));
        },
        [totalPanels],
    );

    const showOverview = useCallback(() => {
        setRawIndex(-1);
    }, []);

    const transform = useMemo(
        () => computePanelFocusTransform(activePanel, maxZoom, fillRatio),
        [activePanel, maxZoom, fillRatio],
    );

    return {
        activeIndex,
        activePanel,
        totalPanels,
        isOverview,
        canNext,
        canPrev,
        transform,
        next,
        prev,
        goTo,
        showOverview,
        readingDirection,
    };
}
