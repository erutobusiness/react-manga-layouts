import type { Meta, StoryObj } from '@storybook/react';
import { KomaFrame, KomaTier, MangaPage, MangaSpread } from '../../index';

const meta = {
    title: 'Page & Spread/MangaSpread',
    component: MangaSpread,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Double-page Japanese manga spread (`rtl` right-page-first or `ltr`), featuring center spine shadow, automatic gutter-edge bleed resolution, full-spread overlays, and responsive fallback to single page or stacked panels.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaSpread>;

export default meta;
type Story = StoryObj<typeof meta>;

const cell = (bg: string, label: string, sub?: string) => (
    <div
        style={{
            width: '100%',
            height: '100%',
            background: bg,
            padding: 16,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            fontWeight: 800,
        }}
    >
        <div style={{ fontSize: '0.9rem' }}>{label}</div>
        {sub && <div style={{ fontSize: '0.75rem', opacity: 0.78 }}>{sub}</div>}
    </div>
);

export const ClimaxDoubleSpread: Story = {
    args: {
        readingDirection: 'rtl',
        responsive: 'spread',
        spineShadow: true,
        children: null,
    },
    render: (args) => (
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <MangaSpread
                {...args}
                spreadOverlay={
                    <div
                        style={{
                            position: 'absolute',
                            top: '44%',
                            left: '50%',
                            transform: 'translate(-50%, -50%) rotate(-5deg)',
                            background: '#111111',
                            color: '#fef08a',
                            padding: '10px 26px',
                            fontWeight: 900,
                            fontSize: '1.3rem',
                            letterSpacing: '0.1em',
                            border: '4px solid #ffffff',
                            boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
                        }}
                    >
                        見開きノド跨ぎブチ抜き!!
                    </div>
                }
            >
                {/* Page 1: Right page in RTL */}
                <MangaPage format="b5" showReadingOrderBadges>
                    <KomaTier ratio={1.1} slant={-4}>
                        <KomaFrame id="r1" bleed={['top', 'outer', 'gutter']}>
                            {cell(
                                'linear-gradient(135deg, #fef3c7, #fbbf24)',
                                '右ページ 1コマ目',
                                'ノド側(左端)まで自動裁ち落とし',
                            )}
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier ratio={1.1} columns={[1.1, 1]} dividerAngles={[9]}>
                        <KomaFrame id="r2">{cell('#f1f5f9', '右ページ 2コマ目')}</KomaFrame>
                        <KomaFrame id="r3" bleed={['gutter']}>
                            {cell('#dbeafe', '右ページ 3コマ目', 'bleed="gutter"')}
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier ratio={0.9}>
                        <KomaFrame id="r4" bleed={['bottom', 'gutter']}>
                            {cell('#fee2e2', '右ページ 4コマ目')}
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>

                {/* Page 2: Left page in RTL */}
                <MangaPage format="b5" showReadingOrderBadges>
                    <KomaTier ratio={0.75} columns={[1, 1]} dividerAngles={[-8]}>
                        <KomaFrame id="l1" bleed={['top', 'gutter']}>
                            {cell('#e0f2fe', '左ページ 1コマ目', 'ノド側(右端)と連続')}
                        </KomaFrame>
                        <KomaFrame id="l2" bleed={['top', 'outer']}>
                            {cell('#f3e8ff', '左ページ 2コマ目')}
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier ratio={1.6}>
                        <KomaFrame id="l3" bleed={['bottom', 'gutter', 'outer']} borderStyle="none">
                            {cell(
                                'linear-gradient(135deg, #0f172a 0%, #312e81 55%, #be123c 100%)',
                                '',
                            )}
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>
            </MangaSpread>
        </div>
    ),
};

export const SinglePagePagedMode: Story = {
    args: {
        readingDirection: 'rtl',
        responsive: 'single',
        singlePageBehavior: 'paged',
        children: null,
    },
    render: (args) => (
        <div style={{ maxWidth: 460, margin: '0 auto' }}>
            <MangaSpread {...args}>
                <MangaPage format="b5" showReadingOrderBadges>
                    <KomaTier>
                        <KomaFrame id="sp1">{cell('#fef3c7', '1ページ目（上段）')}</KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1, 1]}>
                        <KomaFrame id="sp2">{cell('#e0f2fe', '1ページ目（右下）')}</KomaFrame>
                        <KomaFrame id="sp3">{cell('#dcfce7', '1ページ目（左下）')}</KomaFrame>
                    </KomaTier>
                </MangaPage>
                <MangaPage format="b5" showReadingOrderBadges>
                    <KomaTier>
                        <KomaFrame id="sp4" bleed={['top', 'bottom', 'start', 'end']}>
                            {cell('#fee2e2', '2ページ目（全面大ゴマ）')}
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>
            </MangaSpread>
        </div>
    ),
};
