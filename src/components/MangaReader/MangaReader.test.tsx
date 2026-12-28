import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MANGA_PRESETS, MangaReader, type MangaReaderPage } from '../../index';

const samplePages: MangaReaderPage[] = [
    {
        id: 'p1',
        title: '第1ページ',
        layout: MANGA_PRESETS.classicThreeTier.layout,
        panels: { p1: 'P1-1', p2: 'P1-2', p3: 'P1-3', p4: 'P1-4', p5: 'P1-5' },
    },
    {
        id: 'p2',
        title: '第2ページ',
        layout: MANGA_PRESETS.actionDiagonal.layout,
        panels: { p1: 'P2-1', p2: 'P2-2', p3: 'P2-3', p4: 'P2-4', p5: 'P2-5' },
    },
    {
        id: 'p3',
        title: '第3ページ',
        layout: MANGA_PRESETS.dramaticClimax.layout,
        panels: { p1: 'P3-1', p2: 'P3-2', p3: 'P3-3', p4: 'P3-4' },
    },
    {
        id: 'p4',
        title: '第4ページ',
        layout: MANGA_PRESETS.flashbackNoir.layout,
        panels: { p1: 'P4-1', p2: 'P4-2', p3: 'P4-3', p4: 'P4-4' },
    },
];

describe('MangaReader (Integrated Spread / Single / Vertical / Guided Reader)', () => {
    it('switches across all 4 reading modes, flips spreads, and updates paper texture live', () => {
        const onModeChange = vi.fn();
        const onPageChange = vi.fn();
        const { container } = render(
            <MangaReader
                pages={samplePages}
                initialMode="spread"
                readingDirection="rtl"
                paperTexture="magazine"
                onModeChange={onModeChange}
                onPageChange={onPageChange}
            />,
        );

        const root = container.querySelector('[data-manga-reader="true"]')!;
        expect(root.getAttribute('data-reader-mode')).toBe('spread');
        expect(root.getAttribute('data-reader-effective-mode')).toBe('spread');
        expect(root.getAttribute('data-reader-texture')).toBe('magazine');
        expect(screen.getByText('P1-1')).toBeInTheDocument();
        expect(screen.getByText('P2-1')).toBeInTheDocument();

        // Turn to next spread (Pages 3-4)
        fireEvent.click(container.querySelector('[data-reader-next="true"]')!);
        expect(onPageChange).toHaveBeenLastCalledWith(2);
        expect(screen.getByText('P3-1')).toBeInTheDocument();

        // Switch to vertical Webtoon scroll mode
        fireEvent.click(container.querySelector('[data-reader-mode-btn="vertical"]')!);
        expect(onModeChange).toHaveBeenLastCalledWith('vertical');
        expect(container.querySelector('[data-reader-vertical="true"]')).toBeInTheDocument();

        // Switch to Guided View mode
        fireEvent.click(container.querySelector('[data-reader-mode-btn="guided"]')!);
        expect(onModeChange).toHaveBeenLastCalledWith('guided');
        expect(container.querySelector('[data-guided-reader="true"]')).toBeInTheDocument();

        // Change paper texture via toolbar dropdown
        fireEvent.change(container.querySelector('[data-reader-texture-select="true"]')!, {
            target: { value: 'newsprint' },
        });
        expect(root.getAttribute('data-reader-texture')).toBe('newsprint');
    });
});
