import React from 'react';
import {
    MANGA_PRESETS,
    type LayoutNode,
    type MangaLayoutPreset,
    type MangaPresetName,
} from '../../core';
import { MangaPage, type MangaPageProps } from '../MangaPage';

export interface MangaTemplateProps extends Omit<MangaPageProps, 'layout' | 'panels' | 'children'> {
    /** Built-in commercial manga preset name, a preset object, or a raw JSON `LayoutNode`. */
    preset?: MangaPresetName | MangaLayoutPreset;
    /** Custom JSON layout tree (used if `preset` is omitted). */
    layout?: LayoutNode;
    /** Panel content keyed by each panel's `id` in the preset or layout tree. */
    panels: Readonly<Record<string, React.ReactNode>>;
    /** Optional floating overlays such as `<KomaInset>` rendered on top of the template. */
    children?: React.ReactNode;
}

/**
 * Data-driven manga page renderer backed by built-in commercial presets (`MANGA_PRESETS`)
 * or any JSON-serializable `LayoutNode` tree.
 */
export const MangaTemplate: React.FC<MangaTemplateProps> = ({
    preset,
    layout,
    panels,
    children,
    ...overrides
}) => {
    const resolvedPreset: MangaLayoutPreset | undefined =
        typeof preset === 'string' ? MANGA_PRESETS[preset] : preset;

    const effectiveLayout =
        layout ?? resolvedPreset?.layout ?? MANGA_PRESETS.classicThreeTier.layout;
    const presetOptions = resolvedPreset?.options ?? {};

    return (
        <MangaPage
            {...presetOptions}
            paperTheme={overrides.paperTheme ?? resolvedPreset?.paperTheme ?? 'white'}
            {...overrides}
            layout={effectiveLayout}
            panels={panels}
        >
            {children}
        </MangaPage>
    );
};
MangaTemplate.displayName = 'MangaTemplate';
