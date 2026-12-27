import type { Meta, StoryObj } from '@storybook/react';
import {
    WebtoonBeat,
    WebtoonBridge,
    WebtoonDialogueRail,
    WebtoonLayer,
    WebtoonStickyScene,
    WebtoonStrip,
    type WebtoonSpacing,
} from '../../index';
import {
    FierceEyesCutInArt,
    MangaSfx,
    RainFlashbackArt,
    SamuraiBreakoutFigure,
    WebtoonAwakeningArt,
    WebtoonNeonCityArt,
} from '../../stories/artwork/MangaArtwork';

const meta = {
    title: 'Webtoon/WebtoonStrip',
    component: WebtoonStrip,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Hit-Webtoon vertical-scroll composition system featuring S-curve left/right beat alignment, zigzag gutter dialogue rails, synced diagonal action slashes, sticky scrollytelling scenes, unclipped breakouts, and proportional "ma" pacing.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof WebtoonStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

const bubble = (text: string, dark = false) => (
    <div
        style={{
            background: dark ? '#0f172a' : '#ffffff',
            color: dark ? '#f8fafc' : '#111111',
            border: `2.5px solid ${dark ? '#38bdf8' : '#111111'}`,
            borderRadius: '24px',
            padding: '12px 20px',
            fontWeight: 800,
            fontSize: '0.92rem',
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.16)',
            display: 'inline-block',
        }}
    >
        {text}
    </div>
);

export const EpisodeVerticalScroll: Story = {
    render: () => (
        <WebtoonStrip
            maxWidth={560}
            theme="light"
            progressBar
            style={{ boxShadow: '0 14px 40px rgba(15,23,42,0.18)' }}
        >
            {/* Opening tall full-bleed neon skyline drop with parallax layers */}
            <WebtoonBeat spacing="none" frame="bleed" minHeight={480} label="Episode Hero">
                <WebtoonLayer depth="bg" parallax={-0.3}>
                    <WebtoonNeonCityArt />
                </WebtoonLayer>
                <WebtoonLayer
                    depth="dialogue"
                    style={{
                        height: 480,
                        padding: '36px 24px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        color: '#ffffff',
                    }}
                >
                    <div style={{ textShadow: '0 2px 12px rgba(2,6,23,0.75)' }}>
                        <div
                            style={{
                                fontSize: '0.78rem',
                                fontWeight: 800,
                                letterSpacing: '0.22em',
                                color: '#38bdf8',
                            }}
                        >
                            EPISODE 01 — VERTICAL CINEMA
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 900, marginTop: 4 }}>
                            境界線の落下
                        </div>
                    </div>
                    <div style={{ alignSelf: 'flex-end' }}>
                        <MangaSfx
                            text="ゴォォォ…"
                            color="#f8fafc"
                            outline="#020617"
                            size="1.9rem"
                            rotate={-4}
                        />
                    </div>
                </WebtoonLayer>
            </WebtoonBeat>

            {/* S-Curve dialogue rail across the whitespace */}
            <WebtoonDialogueRail pattern="zigzag-rtl" gap={18} overlapTop={24}>
                {bubble('「ここから飛び降りる気か…!?」')}
                {bubble('「他に道はない。下を見てみろ」')}
            </WebtoonDialogueRail>

            {/* S-Curve right-aligned beat -> left-aligned beat */}
            <WebtoonBeat
                spacing="tight"
                align="right"
                width="medium"
                frame="framed"
                reveal="slide-left"
                minHeight={210}
                label="Right Beat"
            >
                <div style={{ height: 210 }}>
                    <FierceEyesCutInArt />
                </div>
            </WebtoonBeat>

            <WebtoonBeat
                spacing="tight"
                align="left"
                width="medium"
                frame="framed"
                reveal="slide-right"
                minHeight={220}
                label="Left Beat"
            >
                <div style={{ height: 220 }}>
                    <RainFlashbackArt />
                </div>
            </WebtoonBeat>

            {/* Vertical monologue bridge */}
            <WebtoonBridge writingMode="vertical" align="center">
                <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#1e293b' }}>
                    あの瞬間、空と地面が入れ替わった。
                </span>
            </WebtoonBridge>

            {/* Angle-synced diagonal slash pair */}
            <WebtoonBeat
                spacing="tight"
                frame="slanted-bottom"
                slantAngle={9}
                reveal="fade-up"
                minHeight={210}
                label="Slash Upper"
            >
                <div style={{ height: 210 }}>
                    <WebtoonNeonCityArt />
                </div>
            </WebtoonBeat>
            <WebtoonBeat
                spacing="tight"
                overlap={16}
                frame="slanted-both"
                slantAngle={9}
                reveal="fade-up"
                minHeight={220}
                label="Slash Lower"
            >
                <div style={{ height: 220 }}>
                    <WebtoonAwakeningArt />
                </div>
            </WebtoonBeat>

            {/* White -> Black blackout mood transition into Sticky Cinematic Scene */}
            <WebtoonBeat
                spacing="scene"
                frame="bleed"
                minHeight={10}
                background="#020617"
                transition={{ from: '#ffffff', to: '#020617', height: 240 }}
                label="Blackout Transition"
            />

            <WebtoonStickyScene
                spacing="none"
                scrollLength={440}
                viewportHeight={320}
                backdropMotion="zoom-in"
                backdrop={<WebtoonNeonCityArt />}
                style={{ background: '#020617' }}
            >
                <div style={{ alignSelf: 'flex-end' }}>{bubble('「もう、迷わない」', true)}</div>
                <div style={{ alignSelf: 'flex-start' }}>
                    {bubble('「この一撃で終わらせる!!」', true)}
                </div>
            </WebtoonStickyScene>

            {/* Climax full-bleed awakening panel with unclipped character breakout */}
            <WebtoonBeat
                spacing="none"
                frame="bleed"
                reveal="zoom-in"
                minHeight={420}
                background="#020617"
                label="Awakening Climax"
                breakout={
                    <div style={{ position: 'absolute', top: -48, right: 16 }}>
                        <SamuraiBreakoutFigure width={150} height={190} />
                    </div>
                }
            >
                <WebtoonLayer depth="bg" parallax={-0.2}>
                    <WebtoonAwakeningArt />
                </WebtoonLayer>
                <WebtoonLayer
                    depth="dialogue"
                    style={{
                        height: 420,
                        padding: 28,
                        display: 'flex',
                        alignItems: 'flex-end',
                    }}
                >
                    <MangaSfx
                        text="覚醒!!"
                        color="#fef08a"
                        outline="#020617"
                        size="3.1rem"
                        rotate={-8}
                    />
                </WebtoonLayer>
            </WebtoonBeat>
        </WebtoonStrip>
    ),
};

export const PacingRhythmScale: Story = {
    render: () => {
        const spacings: WebtoonSpacing[] = ['tight', 'normal', 'pause', 'scene', 'cliffhanger'];
        return (
            <WebtoonStrip maxWidth={520} theme="light" optimizeOffscreen={false}>
                <WebtoonBeat spacing="none" frame="framed" minHeight={120} background="#0f172a">
                    <div style={{ padding: 20, fontWeight: 800, color: '#f8fafc' }}>
                        Base Beat (spacing=&quot;none&quot;)
                    </div>
                </WebtoonBeat>
                {spacings.map((sp) => (
                    <WebtoonBeat
                        key={sp}
                        spacing={sp}
                        frame="framed"
                        minHeight={120}
                        background="#f8fafc"
                    >
                        <div style={{ padding: 20, fontWeight: 800 }}>spacing=&quot;{sp}&quot;</div>
                    </WebtoonBeat>
                ))}
            </WebtoonStrip>
        );
    },
};
