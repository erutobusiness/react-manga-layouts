import type { Meta, StoryObj } from '@storybook/react';
import { GuidedReader, KomaBreakout, KomaFrame, KomaTier } from '../../index';
import {
    ClimaxImpactSpreadArt,
    KatanaFlashArt,
    MangaSfx,
    RainFlashbackArt,
    ShonenRooftopArt,
    VerticalBalloon,
} from '../../stories/artwork/MangaArtwork';

const meta = {
    title: 'Reading Modes/GuidedReader',
    component: GuidedReader,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Panel-by-panel Guided View reader (`GuidedReader` + `useKomaReader`). Click the canvas or press ArrowLeft / ArrowRight / Space / Escape to glide between panels in Japanese RTL reading order.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof GuidedReader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InteractiveGuidedView: Story = {
    render: () => (
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
            <GuidedReader format="b5" readingDirection="rtl" showReadingOrderBadges>
                <KomaTier ratio={1.08} slant={-4}>
                    <KomaFrame
                        id="g1"
                        bleed={['top', 'start', 'end']}
                        borderStyle="pen"
                        label="対峙"
                    >
                        <ShonenRooftopArt />
                        <KomaBreakout
                            layer="dialogue"
                            anchor="top-right"
                            offset={{ x: -28, y: 14 }}
                        >
                            <VerticalBalloon text="静寂を切り裂く" />
                        </KomaBreakout>
                    </KomaFrame>
                </KomaTier>
                <KomaTier ratio={1.05} columns={[1.15, 1]} dividerAngles={[10]}>
                    <KomaFrame id="g2" borderStyle="pen" label="視線">
                        <KatanaFlashArt />
                        <KomaBreakout layer="dialogue" anchor="top-left" offset={{ x: 18, y: 14 }}>
                            <VerticalBalloon text="待っていたぞ" />
                        </KomaBreakout>
                    </KomaFrame>
                    <KomaFrame id="g3" borderStyle="shattered" label="応答">
                        <KatanaFlashArt dark />
                    </KomaFrame>
                </KomaTier>
                <KomaTier ratio={1.05} columns={[0.9, 1.3]} dividerAngles={[-8]}>
                    <KomaFrame id="g4" borderStyle="pen" label="抜刀">
                        <RainFlashbackArt />
                    </KomaFrame>
                    <KomaFrame id="g5" bleed={['bottom', 'end']} borderStyle="pen" label="一閃">
                        <ClimaxImpactSpreadArt />
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <MangaSfx text="ドン!!" size="2.2rem" />
                        </div>
                    </KomaFrame>
                </KomaTier>
            </GuidedReader>
        </div>
    ),
};
