import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
    KomaBreakout,
    KomaCutIn,
    KomaFrame,
    KomaInset,
    KomaSplit,
    KomaTier,
    MangaPage,
} from '../../index';

describe('MangaPage + 5-layer stack', () => {
    it('renders all 5 manga layers and preserves DOM reading order in RTL', () => {
        const onComputed = vi.fn();
        const { container } = render(
            <MangaPage
                format="b5"
                readingDirection="rtl"
                showReadingOrderBadges
                onLayoutComputed={onComputed}
            >
                <KomaTier ratio={1.2} slant={-4}>
                    <KomaFrame id="p1" bleed={['top', 'start', 'end']} label="Opening">
                        <span>First beat</span>
                        <KomaBreakout anchor="bottom-left" offset={{ x: -16, y: 12 }} whiteBacking>
                            <span data-testid="hero-breakout">HERO</span>
                        </KomaBreakout>
                        <KomaBreakout layer="dialogue" anchor="top-right">
                            <span data-testid="dialogue-overlay">いくぞ!!</span>
                        </KomaBreakout>
                    </KomaFrame>
                </KomaTier>
                <KomaTier ratio={1} columns={[1.2, 1]} dividerAngles={[8]}>
                    <KomaFrame id="p2" label="Right beat">
                        <span>Second beat</span>
                    </KomaFrame>
                    <KomaSplit direction="vertical" ratios={[1, 1]}>
                        <KomaFrame id="p3" label="Left upper">
                            <span>Third beat</span>
                        </KomaFrame>
                        <KomaFrame id="p4" borderStyle="double" label="Left lower">
                            <span>Fourth beat</span>
                        </KomaFrame>
                    </KomaSplit>
                </KomaTier>
                <KomaInset x={36} y={40} width={28} height={22} angle={-3} label="Inset reaction">
                    <span data-testid="inset-text">えっ!?</span>
                </KomaInset>
            </MangaPage>,
        );

        expect(container.querySelector('[data-manga-layer="paper"]')).toBeInTheDocument();
        expect(container.querySelector('[data-manga-layer="art"]')).toBeInTheDocument();
        expect(container.querySelector('[data-manga-layer="border"]')).toBeInTheDocument();
        expect(container.querySelector('[data-manga-layer="breakout"]')).toBeInTheDocument();
        expect(container.querySelector('[data-manga-layer="overlay"]')).toBeInTheDocument();

        const panels = Array.from(container.querySelectorAll('[data-koma-panel="true"]'));
        expect(panels.map((el) => el.getAttribute('data-koma-id'))).toEqual([
            'p1',
            'p2',
            'p3',
            'p4',
        ]);
        expect(panels.map((el) => el.getAttribute('data-reading-order'))).toEqual([
            '1',
            '2',
            '3',
            '4',
        ]);

        // Breakout portaled out of clipped panel into breakout layer
        const breakoutLayer = container.querySelector('[data-manga-layer="breakout"]')!;
        expect(breakoutLayer).toContainElement(screen.getByTestId('hero-breakout'));

        // Dialogue breakout and inset panel portaled into overlay layer
        const overlayLayer = container.querySelector('[data-manga-layer="overlay"]')!;
        expect(overlayLayer).toContainElement(screen.getByTestId('dialogue-overlay'));
        expect(overlayLayer).toContainElement(screen.getByTestId('inset-text'));

        expect(onComputed).toHaveBeenCalled();
        const svgPaths = container.querySelectorAll('[data-manga-layer="border"] path');
        expect(svgPaths.length).toBeGreaterThanOrEqual(5); // p4 has double border (2 paths)
    });

    it('renders panels cleanly in stack mode without SVG border overlay', () => {
        const { container } = render(
            <MangaPage responsive="stack" readingDirection="rtl">
                <KomaTier columns={[1, 1]}>
                    <KomaFrame id="r">Right panel</KomaFrame>
                    <KomaFrame id="l">Left panel</KomaFrame>
                </KomaTier>
            </MangaPage>,
        );

        const page = container.querySelector('[data-manga-page="true"]');
        expect(page?.getAttribute('data-manga-mode')).toBe('stack');
        expect(container.querySelector('[data-manga-layer="border"]')).not.toBeInTheDocument();

        const panels = Array.from(container.querySelectorAll('[data-koma-panel="true"]'));
        expect(panels.map((p) => p.getAttribute('data-koma-id'))).toEqual(['r', 'l']);
    });

    it('keeps stacked dialogue breakouts overlaid and constrains KomaCutIn & KomaInset proportions in stack mode', () => {
        const { container } = render(
            <MangaPage responsive="stack" readingDirection="rtl">
                <KomaTier>
                    <KomaFrame id="s1">
                        <span>Art</span>
                        <KomaBreakout layer="dialogue" anchor="top-right">
                            <span data-testid="stacked-dialogue">セリフ</span>
                        </KomaBreakout>
                    </KomaFrame>
                </KomaTier>
                <KomaCutIn y={50} height={12}>
                    <span>CutIn</span>
                </KomaCutIn>
                <KomaInset x={10} y={10} width={26} height={22} shape="diamond">
                    <span>Inset</span>
                </KomaInset>
            </MangaPage>,
        );

        const dialogue = container.querySelector(
            '[data-manga-breakout="stacked"][data-manga-layer="dialogue"]',
        ) as HTMLElement | null;
        expect(dialogue).toBeInTheDocument();
        expect(dialogue?.style.top).toBe('8px');
        expect(dialogue?.style.right).toBe('8px');

        const cutIn = container.querySelector('[data-manga-cutin="true"]') as HTMLElement | null;
        expect(cutIn?.style.aspectRatio).toMatch(/\d/);

        const inset = container.querySelector('[data-manga-inset="true"]') as HTMLElement | null;
        expect(inset?.style.width).toMatch(/%$/);
        expect(inset?.style.aspectRatio).toBe('26 / 22');
    });

    it('renders half-clipped breakouts with SVG dilation filter, KomaCutIn, multi-shape KomaInset, fade masks, and manuscript guides', () => {
        const { container } = render(
            <MangaPage format="spread-b5" readingDirection="rtl" spineShadow showManuscriptGuides>
                <KomaTier columns={[1, 1]} dividerAngles={[8]}>
                    <KomaFrame id="p1" borderStyle="pen" safeContent>
                        <KomaBreakout escapeEdges={['top']} whiteBacking backingSize={6}>
                            <span data-testid="half-clip-hero">HERO</span>
                        </KomaBreakout>
                    </KomaFrame>
                    <KomaFrame id="p2" borderStyle="fade">
                        <span>Flashback</span>
                    </KomaFrame>
                </KomaTier>
                <KomaCutIn y={52} height={12} angle={-6}>
                    <span data-testid="cutin-text">EYES</span>
                </KomaCutIn>
                <KomaInset x={10} y={10} width={22} height={22} shape="diamond">
                    <span data-testid="diamond-inset">FLASH</span>
                </KomaInset>
            </MangaPage>,
        );

        expect(container.querySelector('[data-manga-layer="guides"]')).toBeInTheDocument();
        expect(container.querySelector('[data-manga-layer="spine"]')).toBeInTheDocument();
        expect(container.querySelector('[data-manga-half-clip="true"]')).toBeInTheDocument();
        expect(container.querySelector('feMorphology[operator="dilate"]')).toBeInTheDocument();
        expect(container.querySelector('[data-manga-cutin="true"]')).toBeInTheDocument();
        expect(container.querySelector('[data-inset-shape="diamond"]')).toBeInTheDocument();
        expect(container.querySelector('mask')).toBeInTheDocument();
    });
});
