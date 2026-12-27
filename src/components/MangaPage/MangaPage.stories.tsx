import type { Meta, StoryObj } from '@storybook/react';
import {
    KomaBreakout,
    KomaCutIn,
    KomaFrame,
    KomaInset,
    KomaSplit,
    KomaTier,
    MangaPage,
} from '../../index';
import {
    FierceEyesCutInArt,
    KatanaFlashArt,
    MangaSfx,
    RainFlashbackArt,
    SamuraiBreakoutFigure,
    ShonenRooftopArt,
    VerticalBalloon,
} from '../../stories/artwork/MangaArtwork';

const meta = {
    title: 'Page & Spread/MangaPage',
    component: MangaPage,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Commercial-grade Japanese manga page engine with G-pen ruled borders, half-clipped breakouts with SVG dilation white backing, diagonal cut-in strips, multi-shape inset panels, safe inscribed content areas, and commercial manuscript tombo guides.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const JapaneseActionPage: Story = {
    render: () => (
        <div
            style={{
                maxWidth: 580,
                margin: '0 auto',
                boxShadow: '0 14px 36px rgba(15,23,42,0.18)',
            }}
        >
            <MangaPage
                format="b5"
                readingDirection="rtl"
                rowGutter={18}
                columnGutter={9}
                margin={20}
                borderWidth={3.5}
                showReadingOrderBadges
            >
                {/* Tier 1: Full-bleed monochrome rooftop confrontation */}
                <KomaTier ratio={1.08} slant={-4}>
                    <KomaFrame
                        id="opening"
                        bleed={['top', 'start', 'end']}
                        borderStyle="pen"
                        label="Rooftop Standoff"
                    >
                        <ShonenRooftopArt />
                        <KomaBreakout
                            layer="dialogue"
                            anchor="top-right"
                            offset={{ x: -34, y: 18 }}
                        >
                            <VerticalBalloon text="今宵、決着をつける" />
                        </KomaBreakout>
                        <KomaBreakout layer="dialogue" anchor="top-left" offset={{ x: 18, y: 22 }}>
                            <VerticalBalloon text="月夜に刃が鳴る" variant="narration" />
                        </KomaBreakout>
                    </KomaFrame>
                </KomaTier>

                {/* Tier 2: Slanted column split with nested left column + half-clipped samurai breakout! */}
                <KomaTier ratio={1.32} columns={[1.18, 1]} dividerAngles={[11]} slant={4}>
                    <KomaFrame id="slash-right" borderStyle="pen" label="Hero Unsheathes">
                        <KatanaFlashArt />
                        {/* Half-clipped breakout: head & blade pierce TOP border, torso clips cleanly at BOTTOM border! */}
                        <KomaBreakout
                            layer="breakout"
                            anchor="top"
                            escapeEdges={['top', 'left', 'right']}
                            offset={{ x: -8, y: -48 }}
                            whiteBacking
                            backingSize={6}
                        >
                            <SamuraiBreakoutFigure width={225} height={315} />
                        </KomaBreakout>
                        <KomaBreakout
                            layer="dialogue"
                            anchor="top-right"
                            offset={{ x: -38, y: 14 }}
                        >
                            <VerticalBalloon text="抜刀!!" variant="shout" />
                        </KomaBreakout>
                    </KomaFrame>

                    <KomaSplit direction="vertical" ratios={[1, 1.1]} angles={[-5]}>
                        <KomaFrame id="nested-top" borderStyle="shattered" label="Blade Shock">
                            <KatanaFlashArt dark />
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <MangaSfx
                                    text="ギィン!!"
                                    color="#ffffff"
                                    outline="#090c14"
                                    size="1.7rem"
                                />
                            </div>
                        </KomaFrame>
                        <KomaFrame
                            id="nested-bottom"
                            bleed={['end']}
                            borderStyle="pen"
                            safeContent
                            label="Counter Stance"
                        >
                            <RainFlashbackArt />
                        </KomaFrame>
                    </KomaSplit>
                </KomaTier>

                {/* Tier 3: Wide full-bleed aftermath with diamond inset reaction */}
                <KomaTier ratio={0.86}>
                    <KomaFrame
                        id="aftershock"
                        bleed={['bottom', 'start', 'end']}
                        borderStyle="pen"
                        label="Aftershock"
                    >
                        <ShonenRooftopArt />
                        <KomaBreakout
                            layer="dialogue"
                            anchor="bottom-left"
                            offset={{ x: 24, y: -18 }}
                        >
                            <MangaSfx text="ドォォン!!" size="2.4rem" rotate={-6} />
                        </KomaBreakout>
                    </KomaFrame>
                </KomaTier>

                {/* Diagonal eye cut-in slicing over the lower split */}
                <KomaCutIn
                    y={67}
                    height={11}
                    angle={-6}
                    haloWidth={6}
                    borderWidth={3.5}
                    label="Eyes Cut-In"
                >
                    <FierceEyesCutInArt />
                </KomaCutIn>

                {/* Multi-shape inset panel (diamond) */}
                <KomaInset
                    x={8}
                    y={69}
                    width={24}
                    height={19}
                    shape="diamond"
                    gutterFrame={6}
                    borderWidth={3}
                    background="#090c14"
                    label="Diamond Flash"
                >
                    <KatanaFlashArt dark />
                </KomaInset>
            </MangaPage>
        </div>
    ),
};

export const BorderStylesCatalog: Story = {
    render: () => {
        const card = (name: string, desc: string, dark = false) => (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    background: dark
                        ? 'radial-gradient(circle at 50% 45%, #1e293b, #090c14)'
                        : 'radial-gradient(circle at 50% 45%, #ffffff, #f1f5f9)',
                    color: dark ? '#f8fafc' : '#111111',
                    padding: 14,
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                }}
            >
                <div style={{ fontWeight: 900, fontSize: '0.9rem' }}>{name}</div>
                <div style={{ fontSize: '0.72rem', opacity: 0.78 }}>{desc}</div>
            </div>
        );

        return (
            <div
                style={{
                    maxWidth: 620,
                    margin: '0 auto',
                    boxShadow: '0 10px 28px rgba(15,23,42,0.12)',
                }}
            >
                <MangaPage format="b5" readingDirection="rtl" rowGutter={18} columnGutter={12}>
                    <KomaTier columns={[1, 1, 1]}>
                        <KomaFrame id="solid" borderStyle="solid">
                            {card('solid', '標準インク枠')}
                        </KomaFrame>
                        <KomaFrame id="pen" borderStyle="pen">
                            {card('pen (Gペン)', '角オーバーシュート')}
                        </KomaFrame>
                        <KomaFrame id="double" borderStyle="double">
                            {card('double', '厳密オフセット二重')}
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1, 1, 1]}>
                        <KomaFrame id="dashed" borderStyle="dashed">
                            {card('dashed', '独白・回想破線')}
                        </KomaFrame>
                        <KomaFrame id="rounded" borderStyle="rounded" borderRadius={16}>
                            {card('rounded', '角丸ベジェ')}
                        </KomaFrame>
                        <KomaFrame id="rough" borderStyle="rough">
                            {card('rough', '震え心理ペン線')}
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1, 1, 1]}>
                        <KomaFrame id="shattered" borderStyle="shattered">
                            {card('shattered', '衝撃ひび割れ枠')}
                        </KomaFrame>
                        <KomaFrame id="fade" borderStyle="fade">
                            <div
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    background:
                                        'radial-gradient(circle at 50% 48%, #334155 0%, #090c14 82%)',
                                    color: '#f8fafc',
                                    padding: '28px 24px',
                                    boxSizing: 'border-box',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    textAlign: 'center',
                                    gap: 6,
                                }}
                            >
                                <div style={{ fontWeight: 900, fontSize: '0.9rem' }}>
                                    fade (回想)
                                </div>
                                <div style={{ fontSize: '0.72rem', opacity: 0.85 }}>
                                    SVGフェザー溶け込み
                                </div>
                            </div>
                        </KomaFrame>
                        <KomaFrame id="open-edge" openEdges={['end', 'bottom']}>
                            {card('openEdges', '任意辺の開放枠')}
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>
            </div>
        );
    },
};

export const CommercialManuscriptGuides: Story = {
    render: () => (
        <div
            style={{
                maxWidth: 560,
                margin: '0 auto',
                boxShadow: '0 10px 28px rgba(15,23,42,0.14)',
            }}
        >
            <MangaPage
                format="b4-commercial"
                readingDirection="rtl"
                showManuscriptGuides
                showReadingOrderBadges
            >
                <KomaTier ratio={1.1} slant={-4}>
                    <KomaFrame id="m1" bleed={['top', 'start', 'end']} borderStyle="pen">
                        <ShonenRooftopArt />
                    </KomaFrame>
                </KomaTier>
                <KomaTier ratio={1} columns={[1.2, 1]} dividerAngles={[9]}>
                    <KomaFrame id="m2" borderStyle="pen" safeContent>
                        <KatanaFlashArt />
                    </KomaFrame>
                    <KomaFrame id="m3" borderStyle="fade">
                        <RainFlashbackArt />
                    </KomaFrame>
                </KomaTier>
            </MangaPage>
        </div>
    ),
};

export const RtlVsLtrReadingOrder: Story = {
    render: () => (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 24,
                maxWidth: 900,
                margin: '0 auto',
            }}
        >
            <div>
                <h3 style={{ margin: '0 0 8px', fontSize: '0.95rem' }}>
                    Japanese RTL (Right → Left)
                </h3>
                <MangaPage format="square" readingDirection="rtl" showReadingOrderBadges>
                    <KomaTier columns={[1, 1, 1]}>
                        <KomaFrame id="r1" borderStyle="pen">
                            <ShonenRooftopArt />
                        </KomaFrame>
                        <KomaFrame id="r2" borderStyle="pen">
                            <KatanaFlashArt />
                        </KomaFrame>
                        <KomaFrame id="r3" borderStyle="pen">
                            <RainFlashbackArt />
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1.3, 1]}>
                        <KomaFrame id="r4" borderStyle="pen">
                            <KatanaFlashArt dark />
                        </KomaFrame>
                        <KomaFrame id="r5" borderStyle="pen">
                            <ShonenRooftopArt />
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>
            </div>
            <div>
                <h3 style={{ margin: '0 0 8px', fontSize: '0.95rem' }}>
                    Western LTR (Left → Right)
                </h3>
                <MangaPage format="square" readingDirection="ltr" showReadingOrderBadges>
                    <KomaTier columns={[1, 1, 1]}>
                        <KomaFrame id="l1" borderStyle="pen">
                            <ShonenRooftopArt />
                        </KomaFrame>
                        <KomaFrame id="l2" borderStyle="pen">
                            <KatanaFlashArt />
                        </KomaFrame>
                        <KomaFrame id="l3" borderStyle="pen">
                            <RainFlashbackArt />
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1.3, 1]}>
                        <KomaFrame id="l4" borderStyle="pen">
                            <KatanaFlashArt dark />
                        </KomaFrame>
                        <KomaFrame id="l5" borderStyle="pen">
                            <ShonenRooftopArt />
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>
            </div>
        </div>
    ),
};

export const MobileStackResponsive: Story = {
    render: () => (
        <div style={{ maxWidth: 360, margin: '0 auto', border: '1px dashed #94a3b8' }}>
            <MangaPage format="b5" readingDirection="rtl" responsive="stack" showReadingOrderBadges>
                <KomaTier columns={[1, 1]} dividerAngles={[10]}>
                    <KomaFrame id="m1" borderStyle="pen">
                        <div style={{ height: 190 }}>
                            <ShonenRooftopArt />
                        </div>
                    </KomaFrame>
                    <KomaFrame id="m2" borderStyle="pen">
                        <div style={{ height: 190 }}>
                            <KatanaFlashArt />
                        </div>
                    </KomaFrame>
                </KomaTier>
                <KomaTier>
                    <KomaFrame id="m3" borderStyle="pen">
                        <div style={{ height: 190 }}>
                            <RainFlashbackArt />
                        </div>
                    </KomaFrame>
                </KomaTier>
            </MangaPage>
        </div>
    ),
};
