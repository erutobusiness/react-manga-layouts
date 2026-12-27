import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MANGA_PRESETS, MangaTemplate } from '../../index';

const meta = {
    title: 'Templates/MangaTemplate',
    component: MangaTemplate,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Data-driven manga page rendering powered by `MANGA_PRESETS` (7 Japanese commercial manga archetypes) or any custom JSON `LayoutNode`.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaTemplate>;

export default meta;
type Story = StoryObj<typeof meta>;

const PALETTE = ['#fef9c3', '#e0f2fe', '#fce7f3', '#dcfce7', '#ede9fe', '#fee2e2'];

function buildDemoSlots(panelIds: readonly string[], isDark: boolean) {
    const slots: Record<string, React.ReactNode> = {};
    panelIds.forEach((id, idx) => {
        const bg = isDark ? (idx % 2 === 0 ? '#1e293b' : '#0f172a') : PALETTE[idx % PALETTE.length];
        slots[id] = (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    background: bg,
                    color: isDark ? '#f8fafc' : '#0f172a',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 8,
                    boxSizing: 'border-box',
                    fontWeight: 800,
                    fontSize: '0.8rem',
                }}
            >
                <span>{idx + 1}</span>
                <span style={{ opacity: 0.72, fontSize: '0.7rem' }}>{id}</span>
            </div>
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
                maxWidth: 1120,
                margin: '0 auto',
            }}
        >
            {Object.values(MANGA_PRESETS).map((preset) => (
                <div key={preset.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                        {preset.nameJa}{' '}
                        <span style={{ fontWeight: 500, fontSize: '0.78rem', color: '#64748b' }}>
                            ({preset.id})
                        </span>
                    </div>
                    <div style={{ maxWidth: preset.id === 'yonkoma' ? 180 : 280 }}>
                        <MangaTemplate
                            preset={preset}
                            showReadingOrderBadges
                            panels={buildDemoSlots(preset.panelIds, preset.paperTheme === 'dark')}
                        />
                    </div>
                </div>
            ))}
        </div>
    ),
};
