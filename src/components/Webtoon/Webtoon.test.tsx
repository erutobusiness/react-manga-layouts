import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
    WEBTOON_SPACING_PX,
    WebtoonBeat,
    WebtoonBridge,
    WebtoonLayer,
    WebtoonStrip,
} from '../../index';

describe('Webtoon vertical-scroll system', () => {
    it('renders strip progress bar, pacing beats, depth layers, gradient transitions, and vertical bridge', () => {
        const { container } = render(
            <WebtoonStrip maxWidth={720} theme="dark" progressBar>
                <WebtoonBeat spacing="tight" frame="bleed" reveal="fade-up" label="Opening">
                    <WebtoonLayer depth="bg" parallax={-0.3}>
                        Sky background
                    </WebtoonLayer>
                    <WebtoonLayer depth="art" parallax={0.1}>
                        Character
                    </WebtoonLayer>
                    <WebtoonLayer depth="dialogue">Speech</WebtoonLayer>
                </WebtoonBeat>

                <WebtoonBridge writingMode="vertical" overlapTop={16}>
                    <span>あの日の記憶がよみがえる</span>
                </WebtoonBridge>

                <WebtoonBeat
                    spacing="cliffhanger"
                    frame="slanted-top"
                    transition={{ from: '#0f172a', to: '#000000', height: 280 }}
                >
                    Climax drop
                </WebtoonBeat>
            </WebtoonStrip>,
        );

        expect(container.querySelector('[data-webtoon-progress="true"]')).toBeInTheDocument();
        expect(screen.getByText('あの日の記憶がよみがえる')).toBeInTheDocument();
        expect(container.querySelector('[data-webtoon-transition="true"]')).toBeInTheDocument();

        const beats = Array.from(container.querySelectorAll('[data-webtoon-beat="true"]'));
        expect(beats.length).toBe(2);
        expect(Number(beats[0].getAttribute('data-webtoon-spacing-px'))).toBe(
            WEBTOON_SPACING_PX.tight,
        );
        expect(Number(beats[1].getAttribute('data-webtoon-spacing-px'))).toBe(
            WEBTOON_SPACING_PX.cliffhanger,
        );

        const layers = Array.from(container.querySelectorAll('[data-webtoon-layer]'));
        expect(layers.map((l) => l.getAttribute('data-webtoon-layer'))).toEqual([
            'bg',
            'art',
            'dialogue',
        ]);
    });
});
