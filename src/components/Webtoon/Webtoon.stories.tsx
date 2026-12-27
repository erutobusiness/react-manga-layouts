import type { Meta, StoryObj } from '@storybook/react';
import {
    WebtoonBeat,
    WebtoonBridge,
    WebtoonLayer,
    WebtoonStrip,
    type WebtoonSpacing,
} from '../../index';

const meta = {
    title: 'Webtoon/WebtoonStrip',
    component: WebtoonStrip,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Vertical-scroll Webtoon composition system featuring proportional "ma" (vertical whitespace pacing), inter-panel color transitions, vertical gutter bridges, and Baseline 2026 CSS Scroll-Driven reveal & parallax animations.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof WebtoonStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EpisodeVerticalScroll: Story = {
    render: () => (
        <WebtoonStrip maxWidth={560} theme="light" progressBar>
            <WebtoonBeat spacing="none" frame="bleed" minHeight={360} label="Episode Hero">
                <WebtoonLayer
                    depth="bg"
                    parallax={-0.35}
                    style={{
                        background:
                            'linear-gradient(180deg, #0284c7 0%, #38bdf8 55%, #fef3c7 100%)',
                    }}
                />
                <WebtoonLayer
                    depth="art"
                    parallax={0.12}
                    style={{
                        height: 360,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        textShadow: '0 2px 10px rgba(15, 23, 42, 0.45)',
                    }}
                >
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.18em' }}>
                        EPISODE 01
                    </div>
                    <div style={{ fontSize: '1.9rem', fontWeight: 900, marginTop: 6 }}>
                        境界の向こう側
                    </div>
                </WebtoonLayer>
            </WebtoonBeat>

            <WebtoonBeat
                spacing="tight"
                frame="framed"
                reveal="fade-up"
                minHeight={240}
                background="#f8fafc"
                label="Dialogue 1"
            >
                <div style={{ padding: 24, fontWeight: 800 }}>
                    spacing=&quot;tight&quot; — テンポの速い導入カット
                </div>
            </WebtoonBeat>

            <WebtoonBridge writingMode="vertical" overlapTop={10} align="center">
                <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#334155' }}>
                    あの瞬間、世界の色が反転した。
                </span>
            </WebtoonBridge>

            <WebtoonBeat
                spacing="pause"
                frame="slanted-both"
                reveal="slide-left"
                minHeight={260}
                background="linear-gradient(135deg, #fde68a, #f97316)"
                label="Slanted Action"
            >
                <div style={{ padding: 36, fontWeight: 900, fontSize: '1.1rem', color: '#111111' }}>
                    frame=&quot;slanted-both&quot; — 斜めカットの加速
                </div>
            </WebtoonBeat>

            <WebtoonBeat
                spacing="scene"
                frame="bleed"
                reveal="zoom-in"
                minHeight={380}
                background="#020617"
                transition={{ from: '#ffffff', to: '#020617', height: 260 }}
                label="Flashback Drop"
            >
                <WebtoonLayer
                    depth="bg"
                    parallax={-0.25}
                    style={{
                        background: 'radial-gradient(circle at 50% 40%, #312e81 0%, #020617 75%)',
                    }}
                />
                <WebtoonLayer
                    depth="dialogue"
                    style={{
                        height: 380,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#f8fafc',
                        fontWeight: 900,
                        fontSize: '1.4rem',
                        letterSpacing: '0.08em',
                    }}
                >
                    白→黒グラデーション暗転 ＋ クライマックス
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
                <WebtoonBeat spacing="none" frame="framed" minHeight={120} background="#e2e8f0">
                    <div style={{ padding: 20, fontWeight: 800 }}>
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
