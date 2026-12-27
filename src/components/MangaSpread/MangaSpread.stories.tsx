import type { Meta, StoryObj } from '@storybook/react';
import {
    KomaBreakout,
    KomaCutIn,
    KomaFrame,
    KomaInset,
    KomaSplit,
    KomaTier,
    MangaPage,
    MangaSpread,
} from '../../index';
import {
    ClimaxImpactSpreadArt,
    FierceEyesCutInArt,
    KatanaFlashArt,
    MangaSfx,
    RainFlashbackArt,
    SamuraiBreakoutFigure,
    ShonenRooftopArt,
    VerticalBalloon,
} from '../../stories/artwork/MangaArtwork';

const meta = {
    title: 'Page & Spread/MangaSpread',
    component: MangaSpread,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Double-page Japanese manga spreads supporting both two-page `<MangaSpread>` composition and unified continuous spine-crossing canvases (`format="spread-b5"`).',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaSpread>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * True Shonen Jump-style unified 2-page spread: one continuous diagonal divider cuts
 * across the binding spine while spine shading and manuscript safety guides stay synchronized.
 */
export const UnifiedBattleSpread: Story = {
    args: {
        children: null,
    },
    render: () => (
        <div
            style={{
                maxWidth: 1080,
                margin: '0 auto',
                boxShadow: '0 18px 44px rgba(15,23,42,0.22)',
            }}
        >
            <MangaPage
                format="spread-b5"
                readingDirection="rtl"
                rowGutter={18}
                columnGutter={10}
                margin={20}
                borderWidth={3.5}
                spineShadow
                showReadingOrderBadges
            >
                <KomaSplit direction="horizontal" ratios={[0.56, 1.44]} angles={[9]}>
                    {/* Right column: 3 rapid setup beats */}
                    <KomaSplit direction="vertical" ratios={[0.95, 1.12, 0.92]} angles={[-5, 4]}>
                        <KomaFrame id="s1" bleed={['top', 'start']} borderStyle="pen">
                            <ShonenRooftopArt />
                            <KomaBreakout
                                layer="dialogue"
                                anchor="top-right"
                                offset={{ x: -30, y: 14 }}
                            >
                                <VerticalBalloon text="見切ったぞ" />
                            </KomaBreakout>
                        </KomaFrame>
                        <KomaFrame id="s2" borderStyle="shattered">
                            <KatanaFlashArt dark />
                            <KomaBreakout layer="dialogue" anchor="center">
                                <MangaSfx
                                    text="ガキン!!"
                                    color="#ffffff"
                                    outline="#090c14"
                                    size="1.8rem"
                                />
                            </KomaBreakout>
                        </KomaFrame>
                        <KomaFrame id="s3" bleed={['bottom', 'start']} borderStyle="pen">
                            <RainFlashbackArt />
                        </KomaFrame>
                    </KomaSplit>

                    {/* Massive spine-crossing left+center climax */}
                    <KomaSplit direction="vertical" ratios={[1.55, 0.65]} angles={[-4]}>
                        <KomaFrame id="hero-spread" bleed={['top', 'end']} borderStyle="pen">
                            <ClimaxImpactSpreadArt />
                            <KomaBreakout
                                layer="breakout"
                                anchor="center"
                                escapeEdges={['top', 'bottom', 'left', 'right']}
                                offset={{ x: 24, y: 12 }}
                                whiteBacking
                                backingSize={7}
                            >
                                <SamuraiBreakoutFigure width={220} height={280} />
                            </KomaBreakout>
                            <KomaBreakout
                                layer="dialogue"
                                anchor="top-left"
                                offset={{ x: 34, y: 26 }}
                            >
                                <MangaSfx text="ズバァッ!!" size="3.1rem" rotate={-11} />
                            </KomaBreakout>
                            <KomaBreakout
                                layer="dialogue"
                                anchor="top-right"
                                offset={{ x: -58, y: 24 }}
                            >
                                <VerticalBalloon text="一閃!!" variant="shout" />
                            </KomaBreakout>
                        </KomaFrame>

                        <KomaSplit direction="horizontal" ratios={[1.1, 0.9]} angles={[10]}>
                            <KomaFrame id="after1" bleed={['bottom']} borderStyle="pen">
                                <KatanaFlashArt />
                            </KomaFrame>
                            <KomaFrame id="after2" bleed={['bottom', 'end']} borderStyle="pen">
                                <ShonenRooftopArt />
                            </KomaFrame>
                        </KomaSplit>
                    </KomaSplit>
                </KomaSplit>

                <KomaCutIn y={67} height={11} angle={-4} haloWidth={7} borderWidth={3.5}>
                    <FierceEyesCutInArt />
                </KomaCutIn>
            </MangaPage>
        </div>
    ),
};

export const ClimaxDoubleSpread: Story = {
    args: {
        readingDirection: 'rtl',
        responsive: 'spread',
        spineShadow: true,
        children: null,
    },
    render: (args) => (
        <div
            style={{
                maxWidth: 1020,
                margin: '0 auto',
                boxShadow: '0 16px 40px rgba(15,23,42,0.2)',
            }}
        >
            <MangaSpread
                {...args}
                spreadOverlay={
                    <div
                        style={{
                            position: 'absolute',
                            top: '44%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                        }}
                    >
                        <MangaSfx text="ドォォン!!" size="3.2rem" rotate={-7} />
                    </div>
                }
            >
                {/* Page 1: Right page in RTL */}
                <MangaPage format="b5" showReadingOrderBadges>
                    <KomaTier ratio={1.08} slant={-4}>
                        <KomaFrame id="r1" bleed={['top', 'outer', 'gutter']} borderStyle="pen">
                            <ShonenRooftopArt />
                            <KomaBreakout
                                layer="dialogue"
                                anchor="top-right"
                                offset={{ x: -30, y: 16 }}
                            >
                                <VerticalBalloon text="ここからが本番だ" />
                            </KomaBreakout>
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier ratio={1.1} columns={[1.1, 1]} dividerAngles={[9]}>
                        <KomaFrame id="r2" borderStyle="pen">
                            <KatanaFlashArt />
                        </KomaFrame>
                        <KomaFrame id="r3" bleed={['gutter']} borderStyle="shattered">
                            <KatanaFlashArt dark />
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier ratio={0.9}>
                        <KomaFrame id="r4" bleed={['bottom', 'gutter']} borderStyle="pen">
                            <RainFlashbackArt />
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>

                {/* Page 2: Left page in RTL */}
                <MangaPage format="b5" showReadingOrderBadges>
                    <KomaTier ratio={0.75} columns={[1, 1]} dividerAngles={[-8]}>
                        <KomaFrame id="l1" bleed={['top', 'gutter']} borderStyle="pen">
                            <KatanaFlashArt />
                        </KomaFrame>
                        <KomaFrame id="l2" bleed={['top', 'outer']} borderStyle="pen">
                            <RainFlashbackArt />
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier ratio={1.6}>
                        <KomaFrame id="l3" bleed={['bottom', 'gutter', 'outer']} borderStyle="none">
                            <ClimaxImpactSpreadArt />
                        </KomaFrame>
                    </KomaTier>
                    <KomaInset
                        x={10}
                        y={70}
                        width={34}
                        height={22}
                        shape="slant"
                        gutterFrame={6}
                        borderWidth={3}
                    >
                        <FierceEyesCutInArt />
                    </KomaInset>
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
                        <KomaFrame id="sp1" borderStyle="pen">
                            <ShonenRooftopArt />
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1, 1]}>
                        <KomaFrame id="sp2" borderStyle="pen">
                            <KatanaFlashArt />
                        </KomaFrame>
                        <KomaFrame id="sp3" borderStyle="pen">
                            <RainFlashbackArt />
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>
                <MangaPage format="b5" showReadingOrderBadges>
                    <KomaTier>
                        <KomaFrame
                            id="sp4"
                            bleed={['top', 'bottom', 'start', 'end']}
                            borderStyle="none"
                        >
                            <ClimaxImpactSpreadArt />
                        </KomaFrame>
                    </KomaTier>
                </MangaPage>
            </MangaSpread>
        </div>
    ),
};
