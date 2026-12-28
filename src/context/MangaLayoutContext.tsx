import React, { createContext, useContext } from 'react';
import type {
    ComputedPageLayout,
    ComputedPanel,
    PageSide,
    PaperTheme,
    ReadingDirection,
} from '../core';

export type ResponsivePageMode = 'page' | 'stack';

export interface SpreadContextValue {
    readingDirection: ReadingDirection;
    forcedMode?: ResponsivePageMode;
}

export const SpreadContext = createContext<SpreadContextValue | null>(null);

export const SpreadPageSideContext = createContext<PageSide | null>(null);

export interface MangaPageContextValue {
    layout: ComputedPageLayout;
    mode: ResponsivePageMode;
    /** Ratio of rendered page width to isotropic layout reference width (`1` before measurement / SSR). */
    pageScale: number;
    paperTheme: PaperTheme;
    paperColor: string;
    inkColor: string;
    breakoutHost: HTMLDivElement | null;
    overlayHost: HTMLDivElement | null;
}

export const MangaPageContext = createContext<MangaPageContextValue | null>(null);

export interface PanelContextValue {
    panel: ComputedPanel;
}

export const PanelContext = createContext<PanelContextValue | null>(null);

export function useMangaPageContext(): MangaPageContextValue | null {
    return useContext(MangaPageContext);
}

export function usePanelContext(): PanelContextValue | null {
    return useContext(PanelContext);
}

export function useSpreadContext(): SpreadContextValue | null {
    return useContext(SpreadContext);
}

export function useSpreadPageSide(): PageSide | null {
    return useContext(SpreadPageSideContext);
}

export const MangaPageProvider: React.FC<{
    value: MangaPageContextValue;
    children: React.ReactNode;
}> = ({ value, children }) => (
    <MangaPageContext.Provider value={value}>{children}</MangaPageContext.Provider>
);
