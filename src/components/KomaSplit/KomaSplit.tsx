import React from 'react';
import type { BleedSpec, PanelBorderStyle, PaperTheme, SplitDirection } from '../../core';

export interface KomaSplitProps {
    /** Direction to split children: `'vertical'` stacks tiers top-to-bottom; `'horizontal'` divides columns in reading order. */
    direction: SplitDirection;
    /** Optional relative size weight inside a parent split. */
    ratio?: number;
    /** Explicit size ratios for each child (overrides child `ratio` props). */
    ratios?: readonly number[];
    /** Slant angles in degrees for each internal divider (`children.length - 1`). */
    angles?: readonly number[];
    /** Override gutter between children in reference units. */
    gutter?: number;
    /** Optional identifier for debugging and geometric contracts. */
    id?: string;
    children?: React.ReactNode;
}

/**
 * Declarative recursive BSP split node used inside `<MangaPage>`.
 */
export const KomaSplit: React.FC<KomaSplitProps> = ({ children }) => <>{children}</>;
KomaSplit.displayName = 'KomaSplit';

export interface KomaTierProps {
    /** Vertical weight of this tier relative to sibling tiers. @default 1 */
    ratio?: number;
    /** Horizontal column ratios for child frames inside this tier. */
    columns?: readonly number[];
    /** Slant angles in degrees for vertical dividers between columns in this tier. */
    dividerAngles?: readonly number[];
    /**
     * Slant angle in degrees applied to the bottom horizontal border separating this tier
     * from the next tier below it.
     */
    slant?: number;
    /** Override horizontal gutter between columns in this tier. */
    gutter?: number;
    id?: string;
    children?: React.ReactNode;
}

/**
 * Ergonomic horizontal manga tier (段) wrapper.
 */
export const KomaTier: React.FC<KomaTierProps> = ({ children }) => <>{children}</>;
KomaTier.displayName = 'KomaTier';

export interface KomaFrameProps {
    /** Unique panel identifier within the page (auto-generated if omitted). */
    id?: string;
    /** Size ratio relative to sibling panels in the same split/tier. @default 1 */
    ratio?: number;
    /** Extend panel flush to the page trim edge(s), omitting outer trim ink borders. */
    bleed?: BleedSpec;
    /** Omit ink borders on specific edges even without bleeding to page trim (open/frameless edge). */
    openEdges?: BleedSpec;
    /** Panel ink frame style (`solid`, `pen`, `double`, `dashed`, `rounded`, `rough`, `shattered`, `fade`, `none`). @default 'solid' */
    borderStyle?: PanelBorderStyle;
    /** Override border stroke width. */
    borderWidth?: number;
    /** Override border ink color. */
    borderColor?: string;
    /** Corner radius for `borderStyle="rounded"`. @default 12 */
    borderRadius?: number;
    /** Panel fill background color or gradient. */
    background?: string;
    /** Optional paper theme override for dark flashback cells. */
    paperTheme?: PaperTheme;
    /**
     * Automatically pads inner content to the panel's computed inscribed safe rectangle
     * so text and UI never get clipped by slanted corners.
     * @default false
     */
    safeContent?: boolean;
    /** Accessible label describing this panel (used by screen readers and GuidedReader). */
    label?: string;
    /** Additional className applied to the panel art container. */
    className?: string;
    /** Additional inline styles applied to the panel art content container. */
    style?: React.CSSProperties;
    /** Panel content (illustrations, `<KomaBreakout>`, or `react-manga-effects` components). */
    children?: React.ReactNode;
}

/**
 * Individual manga panel cell inside `<MangaPage>`, `<KomaTier>`, or `<KomaSplit>`.
 */
export const KomaFrame: React.FC<KomaFrameProps> = ({ children }) => <>{children}</>;
KomaFrame.displayName = 'KomaFrame';
