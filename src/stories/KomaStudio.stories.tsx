import React, { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
    MANGA_PRESETS,
    MangaPage,
    PAPER_FORMATS,
    type LayoutNode,
    type MangaPresetName,
    type PaperFormat,
    type PaperTheme,
    type ReadingDirection,
} from '../index';

const meta = {
    title: 'Showcase/KomaStudio',
    parameters: {
        layout: 'fullscreen',
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function applySlantOffset(node: LayoutNode, delta: number): LayoutNode {
    if (node.type === 'panel' || delta === 0) return node;
    const count = Math.max(0, node.children.length - 1);
    const nextAngles = Array.from({ length: count }, (_, idx) => {
        const base = node.angles?.[idx] ?? 0;
        const sign = idx % 2 === 0 ? 1 : -1;
        return base + delta * sign;
    });
    return {
        ...node,
        angles: nextAngles,
        children: node.children.map((c) => applySlantOffset(c, delta * 0.6)),
    };
}

const COLORS = ['#fef9c3', '#e0f2fe', '#fce7f3', '#dcfce7', '#ede9fe', '#fee2e2'];

const KomaStudioView: React.FC = () => {
    const [presetKey, setPresetKey] = useState<MangaPresetName>('actionDiagonal');
    const [format, setFormat] = useState<PaperFormat>('b5');
    const [direction, setDirection] = useState<ReadingDirection>('rtl');
    const [paperTheme, setPaperTheme] = useState<PaperTheme>('white');
    const [rowGutter, setRowGutter] = useState(18);
    const [columnGutter, setColumnGutter] = useState(9);
    const [borderWidth, setBorderWidth] = useState(3.5);
    const [slantBoost, setSlantBoost] = useState(0);
    const [previewMobile, setPreviewMobile] = useState(false);
    const [showBadges, setShowBadges] = useState(true);
    const [copied, setCopied] = useState(false);

    const preset = MANGA_PRESETS[presetKey];
    const effectiveLayout = useMemo(
        () => applySlantOffset(preset.layout, slantBoost),
        [preset.layout, slantBoost],
    );

    const panelSlots = useMemo(() => {
        const isDark = paperTheme === 'dark';
        const slots: Record<string, React.ReactNode> = {};
        preset.panelIds.forEach((id, idx) => {
            slots[id] = (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        background: isDark
                            ? idx % 2 === 0
                                ? '#1e293b'
                                : '#0f172a'
                            : COLORS[idx % COLORS.length],
                        color: isDark ? '#f8fafc' : '#0f172a',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 12,
                        boxSizing: 'border-box',
                        fontWeight: 800,
                    }}
                >
                    <span style={{ fontSize: '0.95rem' }}>{id}</span>
                </div>
            );
        });
        return slots;
    }, [preset.panelIds, paperTheme]);

    const snippet = useMemo(() => {
        return `import 'react-manga-layouts/style.css';
import { MangaTemplate } from 'react-manga-layouts';

<MangaTemplate
    preset="${presetKey}"
    format="${format}"
    readingDirection="${direction}"
    paperTheme="${paperTheme}"
    rowGutter={${rowGutter}}
    columnGutter={${columnGutter}}
    borderWidth={${borderWidth}}
    responsive="${previewMobile ? 'stack' : 'auto'}"
    panels={{
${preset.panelIds.map((id) => `        ${id}: <div>Panel ${id}</div>,`).join('\n')}
    }}
/>`;
    }, [
        presetKey,
        format,
        direction,
        paperTheme,
        rowGutter,
        columnGutter,
        borderWidth,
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

    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(280px, 340px) minmax(0, 1fr)',
                minHeight: '100vh',
                background: '#f8fafc',
                fontFamily: '"Noto Sans JP", system-ui, sans-serif',
            }}
        >
            <aside
                style={{
                    padding: 20,
                    borderRight: '1px solid #e2e8f0',
                    background: '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                }}
            >
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900 }}>
                        Koma Layout Studio
                    </h2>
                    <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#475569' }}>
                        日本の漫画のコマ割り・斜めガター・読み順・スマホ縦積みをリアルタイムに検証
                    </p>
                </div>

                <label
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        fontSize: '0.82rem',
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
                            fontSize: '0.82rem',
                            fontWeight: 700,
                        }}
                    >
                        Paper Format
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
                            fontSize: '0.82rem',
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

                <label
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        fontSize: '0.82rem',
                        fontWeight: 700,
                    }}
                >
                    Paper Theme
                    <select
                        value={paperTheme}
                        onChange={(e) => setPaperTheme(e.target.value as PaperTheme)}
                        style={{ padding: 6 }}
                    >
                        <option value="white">White (標準紙地)</option>
                        <option value="cream">Cream (単行本)</option>
                        <option value="dark">Dark (回想黒バック)</option>
                    </select>
                </label>

                <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>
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

                <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>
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

                <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>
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

                <label style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                    枠線太さ (borderWidth): {borderWidth}px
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

                <div style={{ display: 'flex', gap: 14, fontSize: '0.82rem', fontWeight: 700 }}>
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
                        <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>JSX Snippet</span>
                        <button
                            type="button"
                            onClick={handleCopy}
                            style={{
                                padding: '4px 10px',
                                border: '1px solid #111111',
                                background: '#111111',
                                color: '#ffffff',
                                fontSize: '0.75rem',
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
                            fontSize: '0.7rem',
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
                    padding: 28,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        width: previewMobile ? 360 : '100%',
                        maxWidth: previewMobile ? 360 : 560,
                        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.14)',
                    }}
                >
                    <MangaPage
                        format={format}
                        readingDirection={direction}
                        paperTheme={paperTheme}
                        rowGutter={rowGutter}
                        columnGutter={columnGutter}
                        borderWidth={borderWidth}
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
