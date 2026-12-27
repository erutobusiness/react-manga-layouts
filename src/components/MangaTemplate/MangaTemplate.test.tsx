import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MANGA_PRESETS, MangaTemplate } from '../../index';

describe('MangaTemplate', () => {
    it('renders built-in presets with slotted panel content', () => {
        const { container } = render(
            <MangaTemplate
                preset="yonkoma"
                panels={{
                    ki: <div>起のコマ</div>,
                    sho: <div>承のコマ</div>,
                    ten: <div>転のコマ</div>,
                    ketsu: <div>結のコマ</div>,
                }}
            />,
        );

        expect(screen.getByText('起のコマ')).toBeInTheDocument();
        expect(screen.getByText('結のコマ')).toBeInTheDocument();
        const panels = container.querySelectorAll('[data-koma-panel="true"]');
        expect(panels.length).toBe(MANGA_PRESETS.yonkoma.panelIds.length);
    });

    it('applies dark paper theme from flashbackNoir preset', () => {
        const { container } = render(
            <MangaTemplate
                preset="flashbackNoir"
                panels={{ p1: 'A', p2: 'B', p3: 'C', p4: 'D' }}
            />,
        );
        const page = container.querySelector('[data-manga-page="true"]');
        expect(page?.getAttribute('data-paper-theme')).toBe('dark');
    });
});
