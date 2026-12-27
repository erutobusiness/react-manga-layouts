import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import 'react-manga-effects/style.css';
import {
    BetaFlash,
    ConcentrationLines,
    ExclamationMark,
    FlashFade,
    LinearSpeedLines,
    Onomatopoeia,
    ScreenShake,
    ScreenTone,
    SparkleMark,
    SpeechBubble,
    SweatMark,
} from 'react-manga-effects';
import {
    KomaBreakout,
    KomaCutIn,
    KomaFrame,
    KomaInset,
    KomaSplit,
    MangaPage,
    WebtoonBeat,
    WebtoonBridge,
    WebtoonDialogueRail,
    WebtoonLayer,
    WebtoonStickyScene,
    WebtoonStrip,
    type PaperTexture,
} from '../index';
import {
    FierceEyesCutInArt,
    RainFlashbackArt,
    SamuraiBreakoutFigure,
    ShonenRooftopArt,
    WebtoonAwakeningArt,
    WebtoonNeonCityArt,
} from './artwork/MangaArtwork';

const meta = {
    title: 'Showcase/WithMangaEffects',
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Official zero-coupling integration showcase combining `react-manga-layouts` (panel geometry, unified spreads, half-clipped breakouts, paper textures, Webtoon pacing) with its sibling package `react-manga-effects` (speech bubbles, concentration lines, beta flash, screen tones, manpu, onomatopoeia, screen shake).',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const CombinedSpreadDemo: React.FC = () => {
    const [shakeToken, setShakeToken] = useState(0);
    const [flashToken, setFlashToken] = useState(0);
    const [texture, setTexture] = useState<PaperTexture>('magazine');
    const [bookEdge, setBookEdge] = useState(true);

    return (
        <div
            style={{
                maxWidth: 1080,
                margin: '0 auto',
                fontFamily: '"Noto Sans JP", system-ui, sans-serif',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    marginBottom: 14,
                    padding: '10px 14px',
                    background: '#0f172a',
                    color: '#f8fafc',
                    borderRadius: 8,
                }}
            >
                <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>
                    react-manga-layouts × react-manga-effects 公式連携デモ
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    <button
                        type="button"
                        onClick={() => setShakeToken((n) => n + 1)}
                        style={{
                            padding: '5px 12px',
                            border: '1px solid #facc15',
                            background: '#facc15',
                            color: '#111111',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            borderRadius: 6,
                            cursor: 'pointer',
                        }}
                    >
                        衝撃シェイク (ScreenShake)
                    </button>
                    <button
                        type="button"
                        onClick={() => setFlashToken((n) => n + 1)}
                        style={{
                            padding: '5px 12px',
                            border: '1px solid #38bdf8',
                            background: '#0284c7',
                            color: '#ffffff',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            borderRadius: 6,
                            cursor: 'pointer',
                        }}
                    >
                        閃光フラッシュ (FlashFade)
                    </button>
                    <select
                        value={texture}
                        onChange={(e) => setTexture(e.target.value as PaperTexture)}
                        style={{
                            padding: '5px 8px',
                            background: '#1e293b',
                            color: '#f8fafc',
                            border: '1px solid #475569',
                            borderRadius: 6,
                            fontSize: '0.78rem',
                            fontWeight: 700,
                        }}
                    >
                        <option value="magazine">紙質: 雑誌ざら紙</option>
                        <option value="tankobon">紙質: 単行本クリーム</option>
                        <option value="newsprint">紙質: ヴィンテージ古紙</option>
                        <option value="none">紙質: デジタル白</option>
                    </select>
                    <label
                        style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={bookEdge}
                            onChange={(e) => setBookEdge(e.target.checked)}
                        />
                        小口厚み
                    </label>
                </div>
            </div>

            <FlashFade active={flashToken > 0} trigger={flashToken} duration={550}>
                <ScreenShake
                    active={shakeToken > 0}
                    trigger={shakeToken}
                    intensity={52}
                    duration={380}
                >
                    <MangaPage
                        format="spread-b5"
                        readingDirection="rtl"
                        rowGutter={18}
                        columnGutter={10}
                        margin={22}
                        borderWidth={3.5}
                        paperTexture={texture}
                        spineShadow
                        bookEdge={bookEdge}
                    >
                        <KomaSplit direction="horizontal" ratios={[0.56, 1.44]} angles={[9]}>
                            {/* Right setup column */}
                            <KomaSplit
                                direction="vertical"
                                ratios={[0.98, 1.08, 0.94]}
                                angles={[-5, 4]}
                            >
                                <KomaFrame id="fx-1" bleed={['top', 'start']} borderStyle="pen">
                                    <ShonenRooftopArt />
                                    <KomaBreakout
                                        layer="dialogue"
                                        anchor="top-right"
                                        offset={{ x: -16, y: 12 }}
                                    >
                                        <SpeechBubble
                                            variant="normal"
                                            writingMode="vertical"
                                            tailPosition="bottom-left"
                                            style={{ fontSize: '0.82rem' }}
                                        >
                                            来るぞ…!!
                                        </SpeechBubble>
                                    </KomaBreakout>
                                </KomaFrame>

                                <KomaFrame id="fx-2" borderStyle="shattered" background="#ffffff">
                                    <LinearSpeedLines
                                        angle={-18}
                                        lineCount={56}
                                        color="rgba(17, 17, 17, 0.72)"
                                        animated={false}
                                        style={{ position: 'absolute', inset: 0 }}
                                    />
                                    <div
                                        style={{
                                            position: 'relative',
                                            zIndex: 1,
                                            height: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 10,
                                        }}
                                    >
                                        <ExclamationMark
                                            size={54}
                                            symbol="!?"
                                            mode="2d"
                                            variant="static"
                                        />
                                        <Onomatopoeia
                                            text="ギィン!!"
                                            variant="impact"
                                            fontSize="1.8rem"
                                            angle={-10}
                                            loop={false}
                                        />
                                    </div>
                                </KomaFrame>

                                <KomaFrame id="fx-3" bleed={['bottom', 'start']} borderStyle="pen">
                                    <ScreenTone
                                        pattern="hatching"
                                        density={36}
                                        opacity={0.3}
                                        backgroundColor="#f8fafc"
                                        style={{ width: '100%', height: '100%' }}
                                    >
                                        <div
                                            style={{
                                                height: '100%',
                                                padding: 16,
                                                boxSizing: 'border-box',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-around',
                                            }}
                                        >
                                            <SweatMark size={44} mode="2d" variant="static" />
                                            <SpeechBubble
                                                variant="whisper"
                                                writingMode="vertical"
                                                tailPosition="bottom-right"
                                                style={{ fontSize: '0.78rem' }}
                                            >
                                                速すぎる…
                                            </SpeechBubble>
                                        </div>
                                    </ScreenTone>
                                </KomaFrame>
                            </KomaSplit>

                            {/* Massive spine-crossing climax powered by ConcentrationLines + BetaFlash + Half-Clipped Breakout */}
                            <KomaSplit direction="vertical" ratios={[1.55, 0.65]} angles={[-4]}>
                                <KomaFrame id="fx-hero" bleed={['top', 'end']} borderStyle="pen">
                                    <BetaFlash
                                        center={{ x: 46, y: 48 }}
                                        innerRadius={30}
                                        rayCount={110}
                                        style={{ position: 'absolute', inset: 0 }}
                                    >
                                        <ConcentrationLines
                                            preset="intense"
                                            center={{ x: 46, y: 48 }}
                                            animated={false}
                                            style={{ position: 'absolute', inset: 0 }}
                                        />
                                    </BetaFlash>

                                    <KomaBreakout
                                        layer="breakout"
                                        anchor="center"
                                        escapeEdges={['top', 'left', 'right']}
                                        offset={{ x: -24, y: 18 }}
                                        whiteBacking
                                        backingSize={7}
                                    >
                                        <SamuraiBreakoutFigure width={240} height={310} />
                                    </KomaBreakout>

                                    <KomaBreakout
                                        layer="dialogue"
                                        anchor="top-left"
                                        offset={{ x: 30, y: 24 }}
                                    >
                                        <Onomatopoeia
                                            text="ズバァッ!!"
                                            variant="impact"
                                            fontSize="3.1rem"
                                            angle={-10}
                                            roughInk
                                            loop={false}
                                        />
                                    </KomaBreakout>

                                    <KomaBreakout
                                        layer="dialogue"
                                        anchor="top-right"
                                        offset={{ x: -58, y: 24 }}
                                    >
                                        <SpeechBubble
                                            variant="explosion"
                                            writingMode="vertical"
                                            style={{ fontSize: '1.05rem', fontWeight: 900 }}
                                        >
                                            一閃!!
                                        </SpeechBubble>
                                    </KomaBreakout>
                                </KomaFrame>

                                <KomaSplit direction="horizontal" ratios={[1.1, 0.9]} angles={[10]}>
                                    <KomaFrame id="fx-after1" bleed={['bottom']} borderStyle="pen">
                                        <ScreenTone
                                            pattern="dots"
                                            density={42}
                                            opacity={0.34}
                                            style={{ width: '100%', height: '100%' }}
                                        >
                                            <div
                                                style={{
                                                    height: '100%',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 14,
                                                }}
                                            >
                                                <SparkleMark size={48} mode="2d" variant="static" />
                                                <Onomatopoeia
                                                    text="ゴゴゴ"
                                                    variant="rumble"
                                                    fontSize="2rem"
                                                    loop={false}
                                                />
                                            </div>
                                        </ScreenTone>
                                    </KomaFrame>

                                    <KomaFrame
                                        id="fx-after2"
                                        bleed={['bottom', 'end']}
                                        borderStyle="pen"
                                    >
                                        <RainFlashbackArt />
                                    </KomaFrame>
                                </KomaSplit>
                            </KomaSplit>
                        </KomaSplit>

                        <KomaCutIn y={67} height={11} angle={-4} haloWidth={7} borderWidth={3.5}>
                            <FierceEyesCutInArt />
                        </KomaCutIn>

                        <KomaInset
                            x={6}
                            y={70}
                            width={18}
                            height={22}
                            shape="diamond"
                            gutterFrame={6}
                            borderWidth={3}
                            background="#ffffff"
                        >
                            <div
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <ExclamationMark size={56} symbol="!!" mode="2d" variant="static" />
                            </div>
                        </KomaInset>
                    </MangaPage>
                </ScreenShake>
            </FlashFade>
        </div>
    );
};

export const CombinedBattleSpread: Story = {
    render: () => <CombinedSpreadDemo />,
};

export const CombinedWebtoonEpisode: Story = {
    render: () => (
        <WebtoonStrip
            maxWidth={560}
            theme="light"
            progressBar
            style={{ boxShadow: '0 16px 40px rgba(15,23,42,0.18)' }}
        >
            <WebtoonBeat spacing="none" frame="bleed" minHeight={440}>
                <WebtoonLayer depth="bg" parallax={-0.3}>
                    <WebtoonNeonCityArt />
                </WebtoonLayer>
                <WebtoonLayer
                    depth="dialogue"
                    style={{
                        height: 440,
                        padding: 26,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                    }}
                >
                    <SpeechBubble
                        variant="narration"
                        style={{ alignSelf: 'flex-start', fontSize: '0.86rem' }}
                    >
                        第1話：境界線の向こう側
                    </SpeechBubble>
                    <div style={{ alignSelf: 'flex-end' }}>
                        <Onomatopoeia
                            text="ゴォォォ"
                            variant="rumble"
                            color="#f8fafc"
                            strokeColor="#020617"
                            outerOutlineColor="#38bdf8"
                            fontSize="2.2rem"
                            loop={false}
                        />
                    </div>
                </WebtoonLayer>
            </WebtoonBeat>

            <WebtoonDialogueRail pattern="zigzag-rtl" gap={16} overlapTop={20}>
                <SpeechBubble
                    variant="rounded"
                    tailPosition="bottom-right"
                    style={{ fontSize: '0.9rem' }}
                >
                    ここから飛ぶ気か…!?
                </SpeechBubble>
                <SpeechBubble variant="shout" style={{ fontSize: '0.95rem', fontWeight: 900 }}>
                    下を見ろ、時間がない!!
                </SpeechBubble>
            </WebtoonDialogueRail>

            <WebtoonBeat
                spacing="tight"
                align="right"
                width="medium"
                frame="framed"
                minHeight={210}
            >
                <div style={{ position: 'relative', height: 210 }}>
                    <FierceEyesCutInArt />
                    <div style={{ position: 'absolute', top: 10, right: 12 }}>
                        <ExclamationMark size={46} symbol="!" mode="2d" variant="static" />
                    </div>
                </div>
            </WebtoonBeat>

            <WebtoonBridge writingMode="vertical" align="center">
                <span style={{ fontWeight: 800, fontSize: '1rem', color: '#1e293b' }}>
                    世界が反転する音がした。
                </span>
            </WebtoonBridge>

            <WebtoonBeat
                spacing="scene"
                frame="bleed"
                minHeight={10}
                background="#020617"
                transition={{ from: '#ffffff', to: '#020617', height: 220 }}
            />

            <WebtoonStickyScene
                spacing="none"
                scrollLength={420}
                viewportHeight={310}
                backdrop={<WebtoonNeonCityArt />}
                style={{ background: '#020617' }}
            >
                <div style={{ alignSelf: 'flex-end' }}>
                    <SpeechBubble variant="flash" style={{ fontSize: '0.9rem', fontWeight: 800 }}>
                        覚悟は決まった
                    </SpeechBubble>
                </div>
            </WebtoonStickyScene>

            <WebtoonBeat
                spacing="none"
                frame="bleed"
                minHeight={400}
                background="#020617"
                breakout={
                    <div style={{ position: 'absolute', top: -44, right: 18 }}>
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
                        height: 400,
                        padding: 28,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                    }}
                >
                    <Onomatopoeia
                        text="ドォォン!!"
                        variant="impact"
                        color="#fef08a"
                        strokeColor="#020617"
                        outerOutlineColor="#ef4444"
                        fontSize="3rem"
                        loop={false}
                    />
                    <SparkleMark size={56} mode="2d" variant="static" />
                </WebtoonLayer>
            </WebtoonBeat>
        </WebtoonStrip>
    ),
};
