import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { KomaFrame, MangaPage, MangaSpread } from '../../index';

describe('MangaSpread', () => {
    it('places page 1 on the right and page 2 on the left in RTL while preserving DOM order', () => {
        const { container } = render(
            <MangaSpread
                readingDirection="rtl"
                responsive="spread"
                spineShadow
                spreadOverlay={<div data-testid="spread-hero">SPREAD TITLE</div>}
            >
                <MangaPage>
                    <KomaFrame id="r1" bleed={['gutter']}>
                        Page 1 (Right)
                    </KomaFrame>
                </MangaPage>
                <MangaPage>
                    <KomaFrame id="l1" bleed={['gutter']}>
                        Page 2 (Left)
                    </KomaFrame>
                </MangaPage>
            </MangaSpread>,
        );

        const slots = Array.from(container.querySelectorAll('[data-spread-page-index]'));
        expect(slots.map((el) => el.getAttribute('data-spread-page-index'))).toEqual(['1', '2']);
        expect(slots.map((el) => el.getAttribute('data-spread-side'))).toEqual(['right', 'left']);

        // Spine bleeds resolve toward center spine on each side
        const pages = Array.from(container.querySelectorAll('[data-manga-page="true"]'));
        expect(pages[0].getAttribute('data-page-side')).toBe('right');
        expect(pages[1].getAttribute('data-page-side')).toBe('left');
        expect(pages[0].querySelector('[data-koma-id="r1"]')?.getAttribute('data-bleed')).toBe(
            'left',
        );
        expect(pages[1].querySelector('[data-koma-id="l1"]')?.getAttribute('data-bleed')).toBe(
            'right',
        );

        expect(container.querySelector('[data-manga-layer="spine"]')).toBeInTheDocument();
        expect(screen.getByTestId('spread-hero')).toBeInTheDocument();
    });

    it('supports paged navigation when narrowed to single page mode', () => {
        render(
            <MangaSpread readingDirection="rtl" responsive="single" singlePageBehavior="paged">
                <MangaPage>
                    <KomaFrame id="p1">First Page Content</KomaFrame>
                </MangaPage>
                <MangaPage>
                    <KomaFrame id="p2">Second Page Content</KomaFrame>
                </MangaPage>
            </MangaSpread>,
        );

        expect(screen.getByText('First Page Content')).toBeInTheDocument();
        expect(screen.queryByText('Second Page Content')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: '次のページ' }));
        expect(screen.getByText('Second Page Content')).toBeInTheDocument();
    });
});
