import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import {
    GuidedReader,
    KomaBreakout,
    KomaCutIn,
    KomaFrame,
    KomaInset,
    KomaSplit,
    KomaTier,
    MANGA_PRESETS,
    MangaPage,
    MangaReader,
    MangaSpread,
    MangaTemplate,
    WebtoonBeat,
    WebtoonBridge,
    WebtoonDialogueRail,
    WebtoonLayer,
    WebtoonStickyScene,
    WebtoonStrip,
} from '../index';

describe('Deterministic SSR compatibility (renderToString)', () => {
    it('renders every exported layout component on the server deterministically without throwing', () => {
        const element = (
            <div>
                <MangaPage
                    format="spread-b5"
                    paperTexture="magazine"
                    spineShadow
                    bookEdge
                    showManuscriptGuides
                    showReadingOrderBadges
                >
                    <KomaTier ratio={1.1} slant={-4}>
                        <KomaFrame id="s1" bleed={['top', 'start', 'end']} borderStyle="pen">
                            <span>SSR Panel 1</span>
                            <KomaBreakout escapeEdges={['top']} whiteBacking>
                                <span>SSR Breakout</span>
                            </KomaBreakout>
                        </KomaFrame>
                    </KomaTier>
                    <KomaSplit direction="horizontal" ratios={[1, 1]} angles={[8]}>
                        <KomaFrame id="s2" borderStyle="shattered" safeContent>
                            <span>SSR Panel 2</span>
                        </KomaFrame>
                        <KomaFrame id="s3" borderStyle="fade">
                            <span>SSR Panel 3</span>
                        </KomaFrame>
                    </KomaSplit>
                    <KomaInset x={20} y={20} width={25} height={20} shape="diamond">
                        <span>SSR Inset</span>
                    </KomaInset>
                    <KomaCutIn y={50} height={12} angle={-6}>
                        <span>SSR CutIn</span>
                    </KomaCutIn>
                </MangaPage>

                <MangaSpread spineShadow bookEdge>
                    <MangaPage>
                        <KomaFrame id="sp-r">Right</KomaFrame>
                    </MangaPage>
                    <MangaPage>
                        <KomaFrame id="sp-l">Left</KomaFrame>
                    </MangaPage>
                </MangaSpread>

                <MangaTemplate
                    preset="yonkoma"
                    panels={{ ki: '1', sho: '2', ten: '3', ketsu: '4' }}
                />

                <GuidedReader>
                    <KomaFrame id="g1">Guided</KomaFrame>
                </GuidedReader>

                <MangaReader
                    pages={[
                        {
                            id: 'p1',
                            layout: MANGA_PRESETS.classicThreeTier.layout,
                            panels: { p1: 'A', p2: 'B', p3: 'C', p4: 'D', p5: 'E' },
                        },
                    ]}
                />

                <WebtoonStrip progressBar>
                    <WebtoonBeat spacing="tight" align="right" width="medium" reveal="fade-up">
                        <WebtoonLayer depth="bg" parallax={-0.2}>
                            BG
                        </WebtoonLayer>
                        <WebtoonLayer depth="art">Art</WebtoonLayer>
                    </WebtoonBeat>
                    <WebtoonDialogueRail pattern="zigzag-rtl">
                        <span>Line 1</span>
                        <span>Line 2</span>
                    </WebtoonDialogueRail>
                    <WebtoonBridge writingMode="vertical">Monologue</WebtoonBridge>
                    <WebtoonStickyScene backdrop={<div>Sky</div>}>
                        <div>Foreground</div>
                    </WebtoonStickyScene>
                </WebtoonStrip>
            </div>
        );

        const first = renderToString(element);
        const second = renderToString(element);

        expect(first.length).toBeGreaterThan(500);
        // Zero Math.random() drift between consecutive SSR renders
        expect(first).toBe(second);
    });
});
