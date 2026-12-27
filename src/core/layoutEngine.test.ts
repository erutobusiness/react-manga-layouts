import { describe, expect, it } from 'vitest';
import contracts from '../../visual-qa/contracts.json';
import {
    MANGA_PRESETS,
    SPREAD_PRESETS,
    computeBreakoutClipPathPage,
    computePageLayout,
    isConvexPolygon,
    isSelfIntersecting,
    measureNormalGutter,
    pointInConvexPolygon,
    type LayoutNode,
} from './index';

describe('core geometry engine — Tier 1 contracts', () => {
    it('satisfies normal-offset gutter, convexity, and non-intersection across all presets', () => {
        for (const preset of Object.values(MANGA_PRESETS)) {
            const computed = computePageLayout(preset.layout, preset.options);
            expect(computed.panels.length).toBe(preset.panelIds.length);

            const byId = new Map(computed.panels.map((p) => [p.id, p]));

            computed.panels.forEach((panel, index) => {
                expect(panel.readingOrder).toBe(index + 1);
                expect(panel.polygon.length).toBeGreaterThanOrEqual(3);
                expect(panel.area).toBeGreaterThanOrEqual(contracts.geometry.minPanelAreaPx2);
                expect(isConvexPolygon(panel.polygon)).toBe(true);
                expect(isSelfIntersecting(panel.polygon)).toBe(false);
                expect(panel.clipPathLocal.startsWith('polygon(')).toBe(true);
            });

            for (const divider of computed.dividers) {
                const beforePolys = divider.beforePanelIds
                    .map((id) => byId.get(id)?.polygon)
                    .filter((p): p is NonNullable<typeof p> => Boolean(p));
                const afterPolys = divider.afterPanelIds
                    .map((id) => byId.get(id)?.polygon)
                    .filter((p): p is NonNullable<typeof p> => Boolean(p));

                const measured = measureNormalGutter(
                    beforePolys,
                    afterPolys,
                    divider.anchor,
                    divider.normal,
                );
                expect(Math.abs(measured - divider.expectedGutter)).toBeLessThanOrEqual(
                    contracts.geometry.maxNormalGutterErrorPx,
                );
            }
        }
    });

    it('enforces exact equal slice widths for equal ratios (no shrinking middle panel)', () => {
        const tree: LayoutNode = {
            type: 'split',
            direction: 'horizontal',
            ratios: [1, 1, 1],
            gutter: 12,
            children: [
                { type: 'panel', id: 'a' },
                { type: 'panel', id: 'b' },
                { type: 'panel', id: 'c' },
            ],
        };
        const layout = computePageLayout(tree, {
            format: 'b5',
            readingDirection: 'rtl',
            margin: 20,
        });
        const widths = layout.panels.map((p) => p.bounds.width);
        expect(Math.abs(widths[0] - widths[1])).toBeLessThanOrEqual(
            contracts.geometry.equalSplitTolerancePx,
        );
        expect(Math.abs(widths[1] - widths[2])).toBeLessThanOrEqual(
            contracts.geometry.equalSplitTolerancePx,
        );
    });

    it('defaults to wider rowGutter than columnGutter for Japanese manga Z-flow', () => {
        const layout = computePageLayout({ type: 'panel', id: 'solo' });
        expect(layout.readingDirection).toBe('rtl');
        expect(layout.rowGutter).toBeGreaterThan(layout.columnGutter);
    });

    it('orders horizontal siblings right-to-left in RTL and left-to-right in LTR while keeping DOM reading order 1..N', () => {
        const tree: LayoutNode = {
            type: 'split',
            direction: 'horizontal',
            ratios: [1, 1, 1],
            children: [
                { type: 'panel', id: 'first' },
                { type: 'panel', id: 'second' },
                { type: 'panel', id: 'third' },
            ],
        };

        const rtl = computePageLayout(tree, { readingDirection: 'rtl' });
        expect(rtl.panels.map((p) => p.id)).toEqual(['first', 'second', 'third']);
        expect(rtl.panels.map((p) => p.readingOrder)).toEqual([1, 2, 3]);
        expect(rtl.panels[0].centroid.x).toBeGreaterThan(rtl.panels[1].centroid.x);
        expect(rtl.panels[1].centroid.x).toBeGreaterThan(rtl.panels[2].centroid.x);

        const ltr = computePageLayout(tree, { readingDirection: 'ltr' });
        expect(ltr.panels.map((p) => p.id)).toEqual(['first', 'second', 'third']);
        expect(ltr.panels[0].centroid.x).toBeLessThan(ltr.panels[1].centroid.x);
        expect(ltr.panels[1].centroid.x).toBeLessThan(ltr.panels[2].centroid.x);
    });

    it('maintains exact perpendicular diagonal gutters at steep slant angles', () => {
        const tree: LayoutNode = {
            type: 'split',
            direction: 'vertical',
            ratios: [1, 1],
            angles: [-14],
            gutter: 16,
            children: [
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1.2, 1],
                    angles: [18],
                    gutter: 10,
                    children: [
                        { type: 'panel', id: 'p1', bleed: ['top', 'start'] },
                        { type: 'panel', id: 'p2', bleed: ['top'] },
                    ],
                },
                {
                    type: 'panel',
                    id: 'p3',
                    bleed: ['bottom', 'start', 'end'],
                },
            ],
        };

        const layout = computePageLayout(tree, { format: 'b5', readingDirection: 'rtl' });
        const byId = new Map(layout.panels.map((p) => [p.id, p]));

        for (const divider of layout.dividers) {
            const before = divider.beforePanelIds.map((id) => byId.get(id)!.polygon);
            const after = divider.afterPanelIds.map((id) => byId.get(id)!.polygon);
            const gap = measureNormalGutter(before, after, divider.anchor, divider.normal);
            expect(Math.abs(gap - divider.expectedGutter)).toBeLessThanOrEqual(
                contracts.geometry.maxNormalGutterErrorPx,
            );
        }
    });

    it('dampens extreme or invalid angles safely without collapsing or self-intersecting panels', () => {
        const tree: LayoutNode = {
            type: 'split',
            direction: 'vertical',
            ratios: [0.25, 0.25, 0.25, 0.25],
            angles: [75, -75, Number.NaN],
            children: [
                { type: 'panel', id: 'p1' },
                { type: 'panel', id: 'p2' },
                { type: 'panel', id: 'p3' },
                { type: 'panel', id: 'p4' },
            ],
        };
        const layout = computePageLayout(tree, { format: 'b5', margin: 20 });
        for (const panel of layout.panels) {
            expect(panel.area).toBeGreaterThanOrEqual(contracts.geometry.minPanelAreaPx2);
            expect(isConvexPolygon(panel.polygon)).toBe(true);
            expect(isSelfIntersecting(panel.polygon)).toBe(false);
        }
    });

    it('extends active bleed edges flush to page trim and omits outer trim ink paths', () => {
        const tree: LayoutNode = {
            type: 'split',
            direction: 'vertical',
            ratios: [1, 1],
            children: [
                { type: 'panel', id: 'top-bleed', bleed: ['top', 'start', 'end'] },
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1, 1, 1],
                    children: [
                        { type: 'panel', id: 'right-col' },
                        // Inner panel asking for all bleed should only bleed bottom (never cross siblings)
                        { type: 'panel', id: 'middle-col', bleed: 'all' },
                        { type: 'panel', id: 'left-col', bleed: ['gutter', 'bottom'] },
                    ],
                },
            ],
        };

        const rightPage = computePageLayout(tree, {
            format: 'b5',
            readingDirection: 'rtl',
            pageSide: 'right',
        });

        const topPanel = rightPage.panels.find((p) => p.id === 'top-bleed')!;
        expect(topPanel.bounds.y).toBeLessThanOrEqual(contracts.geometry.bleedEdgeTolerancePx);
        expect(topPanel.bounds.x).toBeLessThanOrEqual(contracts.geometry.bleedEdgeTolerancePx);
        expect(
            Math.abs(topPanel.bounds.x + topPanel.bounds.width - rightPage.width),
        ).toBeLessThanOrEqual(contracts.geometry.bleedEdgeTolerancePx);
        // Open bleed edges should not produce a closed Z polygon path
        expect(topPanel.borderPaths.length).toBe(1);
        expect(topPanel.borderPaths[0].endsWith('Z')).toBe(false);

        const middlePanel = rightPage.panels.find((p) => p.id === 'middle-col')!;
        expect(middlePanel.bleedEdges).toEqual(['bottom']);

        const leftColOnRightPage = rightPage.panels.find((p) => p.id === 'left-col')!;
        expect(leftColOnRightPage.bleedEdges).toContain('left'); // spine/gutter on right page is left edge
        expect(leftColOnRightPage.bounds.x).toBeLessThanOrEqual(
            contracts.geometry.bleedEdgeTolerancePx,
        );

        // On the left page of a spread, gutter is the right edge
        const leftPage = computePageLayout(
            {
                type: 'panel',
                id: 'spine-bleed',
                bleed: ['gutter'],
            },
            { format: 'b5', readingDirection: 'rtl', pageSide: 'left' },
        );
        expect(leftPage.panels[0].bleedEdges).toEqual(['right']);
        expect(
            Math.abs(
                leftPage.panels[0].bounds.x + leftPage.panels[0].bounds.width - leftPage.width,
            ),
        ).toBeLessThanOrEqual(contracts.geometry.bleedEdgeTolerancePx);
    });

    it('generates valid deterministic SVG border paths across all 6 border styles', () => {
        const tree: LayoutNode = {
            type: 'split',
            direction: 'vertical',
            children: [
                {
                    type: 'split',
                    direction: 'horizontal',
                    children: [
                        { type: 'panel', id: 'solid', borderStyle: 'solid' },
                        { type: 'panel', id: 'none', borderStyle: 'none' },
                        { type: 'panel', id: 'double', borderStyle: 'double' },
                    ],
                },
                {
                    type: 'split',
                    direction: 'horizontal',
                    children: [
                        { type: 'panel', id: 'dashed', borderStyle: 'dashed' },
                        { type: 'panel', id: 'rounded', borderStyle: 'rounded', borderRadius: 14 },
                        { type: 'panel', id: 'rough', borderStyle: 'rough' },
                    ],
                },
            ],
        };

        const runA = computePageLayout(tree);
        const runB = computePageLayout(tree);

        const byId = new Map(runA.panels.map((p) => [p.id, p]));
        expect(byId.get('solid')!.borderPaths.length).toBe(1);
        expect(byId.get('none')!.borderPaths.length).toBe(0);
        expect(byId.get('double')!.borderPaths.length).toBe(2);
        expect(byId.get('dashed')!.borderPaths.length).toBe(1);
        expect(byId.get('rounded')!.borderPaths[0]).toContain('Q ');
        expect(byId.get('rough')!.borderPaths).toEqual(
            runB.panels.find((p) => p.id === 'rough')!.borderPaths,
        );

        // Bleed + double border omits top/left outer AND inner trim strokes
        const bleedDouble = computePageLayout(
            {
                type: 'split',
                direction: 'vertical',
                children: [
                    { type: 'panel', id: 'bd', bleed: ['top', 'left'], borderStyle: 'double' },
                    { type: 'panel', id: 'rest' },
                ],
            },
            { readingDirection: 'ltr' },
        );
        const bdPanel = bleedDouble.panels.find((p) => p.id === 'bd')!;
        expect(bdPanel.borderPaths.length).toBe(2);
        expect(bdPanel.borderPaths.every((d) => !d.endsWith('Z'))).toBe(true);
    });

    it('validates spread presets cleanly on both right and left pages', () => {
        const right = computePageLayout(
            SPREAD_PRESETS.climaxSpread.rightPage.layout,
            SPREAD_PRESETS.climaxSpread.rightPage.options,
        );
        const left = computePageLayout(
            SPREAD_PRESETS.climaxSpread.leftPage.layout,
            SPREAD_PRESETS.climaxSpread.leftPage.options,
        );
        expect(right.pageSide).toBe('right');
        expect(left.pageSide).toBe('left');
        expect(right.panels.length).toBeGreaterThan(0);
        expect(left.panels.length).toBeGreaterThan(0);
    });

    it('guarantees all 4 corners of safeRect lie strictly inside slanted panel polygons', () => {
        for (const preset of Object.values(MANGA_PRESETS)) {
            const layout = computePageLayout(preset.layout, preset.options);
            for (const panel of layout.panels) {
                const r = panel.safeRect;
                expect(r.width).toBeGreaterThan(10);
                expect(r.height).toBeGreaterThan(10);
                const corners = [
                    { x: r.x, y: r.y },
                    { x: r.x + r.width, y: r.y },
                    { x: r.x + r.width, y: r.y + r.height },
                    { x: r.x, y: r.y + r.height },
                ];
                for (const c of corners) {
                    expect(pointInConvexPolygon(c, panel.polygon, 0.5)).toBe(true);
                }
            }
        }
    });

    it('supports pen, shattered, fade border styles and arbitrary openEdges', () => {
        const tree: LayoutNode = {
            type: 'split',
            direction: 'horizontal',
            children: [
                { type: 'panel', id: 'pen-p', borderStyle: 'pen' },
                { type: 'panel', id: 'shatter-p', borderStyle: 'shattered' },
                { type: 'panel', id: 'fade-p', borderStyle: 'fade' },
                { type: 'panel', id: 'open-p', openEdges: ['end', 'bottom'] },
            ],
        };
        const layout = computePageLayout(tree, { readingDirection: 'rtl' });
        const byId = new Map(layout.panels.map((p) => [p.id, p]));

        // Pen draws 4 individually ruled overshoot strokes
        expect(byId.get('pen-p')!.borderPaths.length).toBe(4);
        // Shattered draws main fractured outline + inward crack spurs
        expect(byId.get('shatter-p')!.borderPaths.length).toBeGreaterThanOrEqual(4);
        // Fade omits ink stroke paths and relies on SVG feather mask
        expect(byId.get('fade-p')!.borderPaths.length).toBe(0);
        // Open edges omit end (left in RTL) and bottom
        expect(byId.get('open-p')!.openEdges).toEqual(['bottom', 'left']);
        expect(byId.get('open-p')!.borderPaths[0].endsWith('Z')).toBe(false);
    });

    it('generates half-clipped breakout polygons that open only on escapeEdges', () => {
        const layout = computePageLayout(MANGA_PRESETS.actionDiagonal.layout, {
            format: 'b5',
            readingDirection: 'rtl',
        });
        const panel = layout.panels[2];
        const halfClip = computeBreakoutClipPathPage(panel.polygon, layout.width, layout.height, [
            'top',
        ]);
        expect(halfClip.startsWith('polygon(')).toBe(true);
        // Escaping top produces negative Y coordinates (< 0%) while bottom stays bounded
        expect(halfClip).toContain('-');

        const fullEscape = computeBreakoutClipPathPage(panel.polygon, layout.width, layout.height, [
            'top',
            'bottom',
            'left',
            'right',
        ]);
        expect(fullEscape).toBe('none');
    });

    it('computes unified 2-page spread spineZone and continuous spine-crossing panels', () => {
        const preset = MANGA_PRESETS.unifiedSpreadBattle;
        const layout = computePageLayout(preset.layout, preset.options);
        expect(layout.pageSide).toBe('spread');
        expect(layout.width).toBe(1200);
        expect(layout.spineZone).toBeDefined();
        const hero = layout.panels.find((p) => p.id === 'heroSpread')!;
        // Hero panel physically crosses the center spine (x = 600)
        expect(hero.bounds.x).toBeLessThan(600);
        expect(hero.bounds.x + hero.bounds.width).toBeGreaterThan(600);
    });
});
