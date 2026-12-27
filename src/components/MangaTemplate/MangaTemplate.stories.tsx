import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MANGA_PRESETS, MangaTemplate } from '../../index';
import {
    ClimaxImpactSpreadArt,
    KatanaFlashArt,
    RainFlashbackArt,
    ShonenRooftopArt,
} from '../../stories/artwork/MangaArtwork';

const meta = {
    title: 'Templates/MangaTemplate',
    component: MangaTemplate,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Data-driven manga page rendering powered by `MANGA_PRESETS` (8 Japanese commercial manga archetypes including unified double-page battle spread) or any custom JSON `LayoutNode`.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaTemplate>;

export default meta;
type Story = StoryObj<typeof meta>;

const ART_SEQUENCE = [
    <ShonenRooftopArt key="roof" />,
    <KatanaFlashArt key="katana" />,
    <RainFlashbackArt key="rain" />,
    <ClimaxImpactSpreadArt key="climax" />,
    <KatanaFlashArt key="katana-dark" dark />,
];

function buildDemoSlots(panelIds: readonly string[], isDark: boolean) {
    const slots: Record<string, React.ReactNode> = {};
    panelIds.forEach((id, idx) => {
        slots[id] = isDark ? (
            idx % 2 === 0 ? (
                <RainFlashbackArt />
            ) : (
                <KatanaFlashArt dark />
            )
        ) : (
            ART_SEQUENCE[idx % ART_SEQUENCE.length]
        );
    });
    return slots;
}

export const AllPresetsCatalog: Story = {
    args: {
        preset: 'classicThreeTier',
        panels: {},
    },
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 24,
                maxWidth: 1180,
                margin: '0 auto',
            }}
        >
            {Object.values(MANGA_PRESETS).map((preset) => {
                const isSpread = preset.options.format === 'spread-b5';
                return (
                    <div
                        key={preset.id}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                            gridColumn: isSpread ? 'span 2' : undefined,
                        }}
                    >
                        <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                            {preset.nameJa}{' '}
                            <span
                                style={{ fontWeight: 500, fontSize: '0.78rem', color: '#64748b' }}
                            >
                                ({preset.id})
                            </span>
                        </div>
                        <div
                            style={{
                                maxWidth: preset.id === 'yonkoma' ? 180 : isSpread ? 560 : 280,
                                boxShadow: '0 6px 18px rgba(15,23,42,0.14)',
                            }}
                        >
                            <MangaTemplate
                                preset={preset}
                                spineShadow={isSpread}
                                showReadingOrderBadges
                                panels={buildDemoSlots(
                                    preset.panelIds,
                                    preset.paperTheme === 'dark',
                                )}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    ),
};
