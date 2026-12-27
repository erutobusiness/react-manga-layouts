import type { Meta, StoryObj } from '@storybook/react';
import { KomaBreakout, KomaFrame, KomaInset, KomaSplit, KomaTier, MangaPage } from '../../index';

const meta = {
    title: 'Page & Spread/MangaPage',
    component: MangaPage,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'Five-layer Japanese manga page engine supporting recursive diagonal BSP splits, exact normal-offset gutters, full-bleed trim extensions, breakout portals with white backing, floating inset panels, and DOM-order-safe RTL reading.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaPage>;

export default meta;
type Story = StoryObj<typeof meta>;

const mangaSceneBg = (gradient: string, title: string, subtitle?: string) => (
    <div
        style={{
            width: '100%',
            height: '100%',
            background: gradient,
            padding: 18,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            fontFamily: '"Noto Sans JP", system-ui, sans-serif',
        }}
    >
        <div
            style={{
                fontWeight: 900,
                fontSize: '0.95rem',
                letterSpacing: '0.04em',
                color: '#0f172a',
            }}
        >
            {title}
        </div>
        {subtitle && (
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>{subtitle}</div>
        )}
    </div>
);

export const JapaneseActionPage: Story = {
    render: () => (
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <MangaPage
                format="b5"
                readingDirection="rtl"
                rowGutter={18}
                columnGutter={9}
                margin={18}
                borderWidth={3.5}
                showReadingOrderBadges
            >
                <KomaTier ratio={1.1} slant={-5}>
                    <KomaFrame
                        id="opening"
                        bleed={['top', 'start', 'end']}
                        label="Establishing Slash"
                    >
                        {mangaSceneBg(
                            'linear-gradient(135deg, #fef3c7 0%, #fde68a 45%, #f59e0b 100%)',
                            '1. 決戦の幕開け（上・左右裁ち落とし）',
                            '斜め分割線に沿ってページ端まで断ち切り',
                        )}
                        <KomaBreakout
                            layer="breakout"
                            anchor="bottom-left"
                            offset={{ x: 26, y: 26 }}
                            whiteBacking
                            backingSize={5}
                        >
                            <div
                                style={{
                                    padding: '10px 18px',
                                    background: '#dc2626',
                                    color: '#ffffff',
                                    fontWeight: 900,
                                    fontSize: '1.1rem',
                                    border: '3px solid #111111',
                                    transform: 'rotate(-7deg)',
                                }}
                            >
                                枠外ブレイクアウト!!
                            </div>
                        </KomaBreakout>
                        <KomaBreakout
                            layer="dialogue"
                            anchor="top-right"
                            offset={{ x: -38, y: 18 }}
                        >
                            <div
                                style={{
                                    background: '#ffffff',
                                    border: '3px solid #111111',
                                    borderRadius: '999px',
                                    padding: '8px 18px',
                                    fontWeight: 900,
                                    fontSize: '0.95rem',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                いくぞ!!
                            </div>
                        </KomaBreakout>
                    </KomaFrame>
                </KomaTier>

                <KomaTier ratio={1.25} columns={[1.2, 1]} dividerAngles={[11]} slant={4}>
                    <KomaFrame id="slash-right" label="Right Strike">
                        <div
                            style={{
                                width: '100%',
                                height: '100%',
                                background: 'linear-gradient(160deg, #e0f2fe 0%, #7dd3fc 100%)',
                                padding: '24px 20px 20px 44px',
                                boxSizing: 'border-box',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                            }}
                        >
                            <div style={{ fontWeight: 900, fontSize: '0.92rem', color: '#0f172a' }}>
                                2. 右コマ（鋭角斜めガター）
                            </div>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155' }}>
                                法線オフセットで隙間幅が完全に一定
                            </div>
                        </div>
                    </KomaFrame>
                    <KomaSplit direction="vertical" ratios={[1, 1.1]} angles={[-5]}>
                        <KomaFrame id="nested-top" label="Counter Eyes">
                            {mangaSceneBg(
                                'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)',
                                '3. 入れ子・上段',
                            )}
                        </KomaFrame>
                        <KomaFrame id="nested-bottom" bleed={['end']} label="Impact">
                            {mangaSceneBg(
                                'linear-gradient(135deg, #fee2e2 0%, #fca5a5 100%)',
                                '4. 入れ子・下段',
                            )}
                        </KomaFrame>
                    </KomaSplit>
                </KomaTier>

                <KomaTier ratio={0.85}>
                    <KomaFrame
                        id="aftershock"
                        bleed={['bottom', 'start', 'end']}
                        label="Aftershock"
                    >
                        {mangaSceneBg(
                            'linear-gradient(90deg, #ede9fe 0%, #c4b5fd 100%)',
                            '5. 引きの横長大ゴマ（下・左右裁ち落とし）',
                        )}
                    </KomaFrame>
                </KomaTier>

                <KomaInset
                    x={31}
                    y={64}
                    width={38}
                    height={14}
                    angle={-4}
                    gutterFrame={6}
                    borderWidth={3}
                    label="Inset Shock"
                >
                    <div
                        style={{
                            width: '100%',
                            height: '100%',
                            background: '#fef08a',
                            padding: '6px 10px',
                            boxSizing: 'border-box',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 900,
                            fontSize: '0.88rem',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        重ねコマ（インサート）
                    </div>
                </KomaInset>
            </MangaPage>
        </div>
    ),
};

export const BorderStylesCatalog: Story = {
    render: () => (
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <MangaPage format="b5" readingDirection="rtl" rowGutter={18} columnGutter={12}>
                <KomaTier columns={[1, 1]}>
                    <KomaFrame id="solid" borderStyle="solid" background="#ffffff">
                        {mangaSceneBg('#ffffff', 'solid', '商業漫画の標準黒インク枠')}
                    </KomaFrame>
                    <KomaFrame id="double" borderStyle="double" background="#fffbeb">
                        {mangaSceneBg('#fffbeb', 'double', '厳密オフセットの二重枠線')}
                    </KomaFrame>
                </KomaTier>
                <KomaTier columns={[1, 1]}>
                    <KomaFrame id="dashed" borderStyle="dashed" background="#f8fafc">
                        {mangaSceneBg('#f8fafc', 'dashed', '回想・独白向けの破線枠')}
                    </KomaFrame>
                    <KomaFrame
                        id="rounded"
                        borderStyle="rounded"
                        borderRadius={16}
                        background="#fdf2f8"
                    >
                        {mangaSceneBg('#fdf2f8', 'rounded', '少女漫画風の角丸ベジェ枠')}
                    </KomaFrame>
                </KomaTier>
                <KomaTier columns={[1, 1]}>
                    <KomaFrame id="rough" borderStyle="rough" background="#f1f5f9">
                        {mangaSceneBg('#f1f5f9', 'rough', '決定論的手描きペン風揺らぎ')}
                    </KomaFrame>
                    <KomaFrame id="none" borderStyle="none" background="#dbeafe">
                        {mangaSceneBg('#dbeafe', 'none (ぶち抜き)', '枠線なしの開放コマ')}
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
                        <KomaFrame id="r1" background="#fef9c3">
                            {mangaSceneBg('#fef9c3', '1コマ目（右）')}
                        </KomaFrame>
                        <KomaFrame id="r2" background="#e0f2fe">
                            {mangaSceneBg('#e0f2fe', '2コマ目（中央）')}
                        </KomaFrame>
                        <KomaFrame id="r3" background="#fce7f3">
                            {mangaSceneBg('#fce7f3', '3コマ目（左）')}
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1.3, 1]}>
                        <KomaFrame id="r4" background="#dcfce7">
                            {mangaSceneBg('#dcfce7', '4コマ目（右下）')}
                        </KomaFrame>
                        <KomaFrame id="r5" background="#ede9fe">
                            {mangaSceneBg('#ede9fe', '5コマ目（左下）')}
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
                        <KomaFrame id="l1" background="#fef9c3">
                            {mangaSceneBg('#fef9c3', 'Panel 1 (Left)')}
                        </KomaFrame>
                        <KomaFrame id="l2" background="#e0f2fe">
                            {mangaSceneBg('#e0f2fe', 'Panel 2 (Center)')}
                        </KomaFrame>
                        <KomaFrame id="l3" background="#fce7f3">
                            {mangaSceneBg('#fce7f3', 'Panel 3 (Right)')}
                        </KomaFrame>
                    </KomaTier>
                    <KomaTier columns={[1.3, 1]}>
                        <KomaFrame id="l4" background="#dcfce7">
                            {mangaSceneBg('#dcfce7', 'Panel 4 (Bottom Left)')}
                        </KomaFrame>
                        <KomaFrame id="l5" background="#ede9fe">
                            {mangaSceneBg('#ede9fe', 'Panel 5 (Bottom Right)')}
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
                    <KomaFrame id="m1" background="#fef3c7">
                        {mangaSceneBg('#fef3c7', '1コマ目（PCでは右上）', 'スマホ縦積みでも1番目')}
                    </KomaFrame>
                    <KomaFrame id="m2" background="#dbeafe">
                        {mangaSceneBg('#dbeafe', '2コマ目（PCでは左上）', 'DOM順のまま2番目')}
                    </KomaFrame>
                </KomaTier>
                <KomaTier>
                    <KomaFrame id="m3" background="#fee2e2">
                        {mangaSceneBg('#fee2e2', '3コマ目（下段）', '読み順が崩れない')}
                    </KomaFrame>
                </KomaTier>
            </MangaPage>
        </div>
    ),
};
