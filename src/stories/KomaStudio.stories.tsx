import React, { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
    MANGA_PRESETS,
    MangaPage,
    PAPER_FORMATS,
    type LayoutNode,
    type MangaPresetName,
    type PanelBorderStyle,
    type PaperFormat,
    type PaperTexture,
    type PaperTheme,
    type ReadingDirection,
} from '../index';
import {
    ClimaxImpactSpreadArt,
    KatanaFlashArt,
    RainFlashbackArt,
    ShonenRooftopArt,
} from './artwork/MangaArtwork';

const meta = {
    title: 'Showcase/KomaStudio',
    parameters: {
        layout: 'fullscreen',
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function transformTree(
    node: LayoutNode,
    slantDelta: number,
    borderOverride: PanelBorderStyle | 'preset',
): LayoutNode {
    if (node.type === 'panel') {
        return {
            ...node,
            ...(borderOverride !== 'preset' ? { borderStyle: borderOverride } : {}),
        };
    }
    const count = Math.max(0, node.children.length - 1);
    const nextAngles =
        slantDelta !== 0
            ? Array.from({ length: count }, (_, idx) => {
                  const base = node.angles?.[idx] ?? 0;
                  const sign = idx % 2 === 0 ? 1 : -1;
                  return base + slantDelta * sign;
              })
            : node.angles;

    return {
        ...node,
        angles: nextAngles,
        children: node.children.map((c) => transformTree(c, slantDelta * 0.6, borderOverride)),
    };
}

const ART_POOL = [
    <ShonenRooftopArt key="a" />,
    <KatanaFlashArt key="b" />,
    <RainFlashbackArt key="c" />,
    <ClimaxImpactSpreadArt key="d" />,
    <KatanaFlashArt key="e" dark />,
];

const KomaStudioView: React.FC = () => {
    const [presetKey, setPresetKey] = useState<MangaPresetName>('unifiedSpreadBattle');
    const [format, setFormat] = useState<PaperFormat>('spread-b5');
    const [direction, setDirection] = useState<ReadingDirection>('rtl');
    const [paperTheme, setPaperTheme] = useState<PaperTheme>('white');
    const [paperTexture, setPaperTexture] = useState<PaperTexture>('magazine');
    const [borderOverride, setBorderOverride] = useState<PanelBorderStyle | 'preset'>('preset');
    const [rowGutter, setRowGutter] = useState(18);
    const [columnGutter, setColumnGutter] = useState(10);
    const [borderWidth, setBorderWidth] = useState(3.5);
    const [slantBoost, setSlantBoost] = useState(0);
    const [previewMobile, setPreviewMobile] = useState(false);
    const [showBadges, setShowBadges] = useState(true);
    const [showGuides, setShowGuides] = useState(true);
    const [spineShadow, setSpineShadow] = useState(true);
    const [bookEdge, setBookEdge] = useState(true);
    const [copied, setCopied] = useState(false);

    const preset = MANGA_PRESETS[presetKey];
    const effectiveLayout = useMemo(
        () => transformTree(preset.layout, slantBoost, borderOverride),
        [preset.layout, slantBoost, borderOverride],
    );

    const panelSlots = useMemo(() => {
        const slots: Record<string, React.ReactNode> = {};
        preset.panelIds.forEach((id, idx) => {
            slots[id] = ART_POOL[idx % ART_POOL.length];
        });
        return slots;
    }, [preset.panelIds]);

    const snippet = useMemo(() => {
        return `import 'react-manga-layouts/style.css';
import { MangaTemplate } from 'react-manga-layouts';

<MangaTemplate
    preset="${presetKey}"
    format="${format}"
    readingDirection="${direction}"
    paperTheme="${paperTheme}"
    paperTexture="${paperTexture}"
    rowGutter={${rowGutter}}
    columnGutter={${columnGutter}}
    borderWidth={${borderWidth}}
    spineShadow={${spineShadow}}
    bookEdge={${bookEdge}}
    showManuscriptGuides={${showGuides}}
    responsive="${previewMobile ? 'stack' : 'auto'}"
    panels={{
${preset.panelIds.map((id) => `        ${id}: <PanelArt id="${id}" />,`).join('\n')}
    }}
/>`;
    }, [
        presetKey,
        format,
        direction,
        paperTheme,
        paperTexture,
        rowGutter,
        columnGutter,
        borderWidth,
        spineShadow,
        bookEdge,
        showGuides,
        previewMobile,
        preset.panelIds,
    ]);

    const handleCopy = async () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            await navigator.clipboard.writeText(snippet);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        }
    };

    const isWideSpread = format === 'spread-b5' || format === 'spread-tankobon';

    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(280px, 330px) minmax(0, 1fr)',
                minHeight: '100vh',
                background: '#e2e8f0',
                fontFamily: '"Noto Sans JP", system-ui, sans-serif',
            }}
        >
            <aside
                style={{
                    padding: 18,
                    borderRight: '1px solid #cbd5e1',
                    background: '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                }}
            >
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900 }}>
                        Koma Layout Studio
                    </h2>
                    <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: '#475569' }}>
                        商業原稿トンボ・統合見開き・Gペン枠・斜めガター・スマホ縦積みをリアルタイム検証
                    </p>
                </div>

                <label
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        fontSize: '0.8rem',
                        fontWeight: 700,
                    }}
                >
                    Preset
                    <select
                        value={presetKey}
                        onChange={(e) => {
                            const next = e.target.value as MangaPresetName;
                            setPresetKey(next);
                            setPaperTheme(MANGA_PRESETS[next].paperTheme);
                            setFormat(MANGA_PRESETS[next].options.format ?? 'b5');
                        }}
                        style={{ padding: 6 }}
                    >
                        {Object.values(MANGA_PRESETS).map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.nameJa} ({p.id})
                            </option>
                        ))}
                    </select>
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <label
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                        }}
                    >
                        Format
                        <select
                            value={format}
                            onChange={(e) => setFormat(e.target.value as PaperFormat)}
                            style={{ padding: 6 }}
                        >
                            {Object.entries(PAPER_FORMATS).map(([k, spec]) => (
                                <option key={k} value={k}>
                                    {spec.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                        }}
                    >
                        Reading Order
                        <select
                            value={direction}
                            onChange={(e) => setDirection(e.target.value as ReadingDirection)}
                            style={{ padding: 6 }}
                        >
                            <option value="rtl">RTL (日本漫画)</option>
                            <option value="ltr">LTR (欧米)</option>
                        </select>
                    </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <label
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                        }}
                    >
                        Border Style
                        <select
                            value={borderOverride}
                            onChange={(e) =>
                                setBorderOverride(e.target.value as PanelBorderStyle | 'preset')
                            }
                            style={{ padding: 6 }}
                        >
                            <option value="preset">Preset Default</option>
                            <option value="pen">pen (Gペン)</option>
                            <option value="solid">solid</option>
                            <option value="double">double</option>
                            <option value="dashed">dashed</option>
                            <option value="rounded">rounded</option>
                            <option value="rough">rough</option>
                            <option value="shattered">shattered</option>
                            <option value="fade">fade (回想)</option>
                            <option value="none">none</option>
                        </select>
                    </label>
                    <label
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                        }}
                    >
                        Paper Texture
                        <select
                            value={paperTexture}
                            onChange={(e) => setPaperTexture(e.target.value as PaperTexture)}
                            style={{ padding: 6 }}
                        >
                            <option value="none">Digital White</option>
                            <option value="magazine">Magazine (雑誌ざら紙)</option>
                            <option value="tankobon">Tankobon (単行本)</option>
                            <option value="vellum">Vellum (原稿ケント)</option>
                            <option value="newsprint">Newsprint (古紙)</option>
                            <option value="halftone">Halftone (網点地紋)</option>
                        </select>
                    </label>
                </div>

                <label
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        fontSize: '0.8rem',
                        fontWeight: 700,
                    }}
                >
                    Paper Theme
                    <select
                        value={paperTheme}
                        onChange={(e) => setPaperTheme(e.target.value as PaperTheme)}
                        style={{ padding: 6 }}
                    >
                        <option value="white">White</option>
                        <option value="cream">Cream</option>
                        <option value="dark">Dark (回想)</option>
                    </select>
                </label>

                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                    段間ガター (rowGutter): {rowGutter}px
                    <input
                        type="range"
                        min={0}
                        max={36}
                        value={rowGutter}
                        onChange={(e) => setRowGutter(Number(e.target.value))}
                        style={{ width: '100%' }}
                    />
                </label>

                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                    コマ間ガター (columnGutter): {columnGutter}px
                    <input
                        type="range"
                        min={0}
                        max={28}
                        value={columnGutter}
                        onChange={(e) => setColumnGutter(Number(e.target.value))}
                        style={{ width: '100%' }}
                    />
                </label>

                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                    斜め角度オフセット: {slantBoost}°
                    <input
                        type="range"
                        min={-15}
                        max={15}
                        value={slantBoost}
                        onChange={(e) => setSlantBoost(Number(e.target.value))}
                        style={{ width: '100%' }}
                    />
                </label>

                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                    枠線太さ: {borderWidth}px
                    <input
                        type="range"
                        min={1}
                        max={8}
                        step={0.5}
                        value={borderWidth}
                        onChange={(e) => setBorderWidth(Number(e.target.value))}
                        style={{ width: '100%' }}
                    />
                </label>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 6,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                    }}
                >
                    <label>
                        <input
                            type="checkbox"
                            checked={showGuides}
                            onChange={(e) => setShowGuides(e.target.checked)}
                        />{' '}
                        原稿トンボ
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            checked={spineShadow}
                            onChange={(e) => setSpineShadow(e.target.checked)}
                        />{' '}
                        ノド影
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            checked={bookEdge}
                            onChange={(e) => setBookEdge(e.target.checked)}
                        />{' '}
                        小口厚み
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            checked={previewMobile}
                            onChange={(e) => setPreviewMobile(e.target.checked)}
                        />{' '}
                        スマホ縦積み
                    </label>
                    <label>
                        <input
                            type="checkbox"
                            checked={showBadges}
                            onChange={(e) => setShowBadges(e.target.checked)}
                        />{' '}
                        読み順番号
                    </label>
                </div>

                <div>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 4,
                        }}
                    >
                        <span style={{ fontSize: '0.76rem', fontWeight: 800 }}>JSX Snippet</span>
                        <button
                            type="button"
                            onClick={handleCopy}
                            style={{
                                padding: '4px 10px',
                                border: '1px solid #111111',
                                background: '#111111',
                                color: '#ffffff',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                            }}
                        >
                            {copied ? 'Copied!' : 'Copy JSX'}
                        </button>
                    </div>
                    <pre
                        style={{
                            margin: 0,
                            padding: 10,
                            background: '#0f172a',
                            color: '#e2e8f0',
                            fontSize: '0.68rem',
                            overflowX: 'auto',
                            borderRadius: 6,
                        }}
                    >
                        {snippet}
                    </pre>
                </div>
            </aside>

            <main
                style={{
                    padding: 24,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        width: previewMobile ? 360 : '100%',
                        maxWidth: previewMobile ? 360 : isWideSpread ? 920 : 540,
                        boxShadow: '0 14px 36px rgba(15, 23, 42, 0.2)',
                    }}
                >
                    <MangaPage
                        format={format}
                        readingDirection={direction}
                        paperTheme={paperTheme}
                        paperTexture={paperTexture}
                        rowGutter={rowGutter}
                        columnGutter={columnGutter}
                        borderWidth={borderWidth}
                        spineShadow={spineShadow}
                        bookEdge={bookEdge}
                        showManuscriptGuides={showGuides}
                        responsive={previewMobile ? 'stack' : 'page'}
                        showReadingOrderBadges={showBadges}
                        layout={effectiveLayout}
                        panels={panelSlots}
                    />
                </div>
            </main>
        </div>
    );
};

export const InteractiveBuilder: Story = {
    render: () => <KomaStudioView />,
};
