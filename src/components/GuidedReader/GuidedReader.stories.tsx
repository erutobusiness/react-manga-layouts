import type { Meta, StoryObj } from '@storybook/react';
import { GuidedReader, KomaFrame, KomaTier } from '../../index';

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

const panelContent = (bg: string, num: string, text: string) => (
    <div
        style={{
            width: '100%',
            height: '100%',
            background: bg,
            padding: 18,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 6,
            textAlign: 'center',
        }}
    >
        <div style={{ fontSize: '0.78rem', fontWeight: 800, opacity: 0.7 }}>{num}</div>
        <div style={{ fontSize: '1.05rem', fontWeight: 900 }}>{text}</div>
    </div>
);

export const InteractiveGuidedView: Story = {
    render: () => (
        <div style={{ maxWidth: 460, margin: '0 auto' }}>
            <GuidedReader format="b5" readingDirection="rtl" showReadingOrderBadges>
                <KomaTier ratio={1.1} slant={-4}>
                    <KomaFrame id="g1" bleed={['top', 'start', 'end']} label="対峙">
                        {panelContent('#fef3c7', 'PANEL 1', '静寂を切り裂く足音')}
                    </KomaFrame>
                </KomaTier>
                <KomaTier ratio={1} columns={[1.15, 1]} dividerAngles={[10]}>
                    <KomaFrame id="g2" label="視線">
                        {panelContent('#dbeafe', 'PANEL 2', '「待っていたぞ」')}
                    </KomaFrame>
                    <KomaFrame id="g3" label="応答">
                        {panelContent('#fce7f3', 'PANEL 3', '「ここで決める！」')}
                    </KomaFrame>
                </KomaTier>
                <KomaTier ratio={1.05} columns={[0.9, 1.3]} dividerAngles={[-8]}>
                    <KomaFrame id="g4" label="抜刀">
                        {panelContent('#dcfce7', 'PANEL 4', '一歩踏み込む')}
                    </KomaFrame>
                    <KomaFrame id="g5" bleed={['bottom', 'end']} label="一閃">
                        {panelContent('#fee2e2', 'PANEL 5', 'ドン!!')}
                    </KomaFrame>
                </KomaTier>
            </GuidedReader>
        </div>
    ),
};
