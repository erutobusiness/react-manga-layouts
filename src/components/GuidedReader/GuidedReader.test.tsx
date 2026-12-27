import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GuidedReader, KomaFrame, KomaTier } from '../../index';

describe('GuidedReader & useKomaReader', () => {
    it('steps forward/backward through panels via buttons and RTL keyboard navigation', () => {
        const onPanelChange = vi.fn();
        const { container } = render(
            <GuidedReader readingDirection="rtl" onPanelChange={onPanelChange}>
                <KomaTier>
                    <KomaFrame id="k1" label="Opening">
                        Beat 1
                    </KomaFrame>
                </KomaTier>
                <KomaTier columns={[1, 1]}>
                    <KomaFrame id="k2" label="Right">
                        Beat 2
                    </KomaFrame>
                    <KomaFrame id="k3" label="Left">
                        Beat 3
                    </KomaFrame>
                </KomaTier>
            </GuidedReader>,
        );

        const root = container.querySelector('[data-guided-reader="true"]')!;
        expect(root.getAttribute('data-active-index')).toBe('-1');

        // RTL: ArrowLeft advances to panel 1
        fireEvent.keyDown(root, { key: 'ArrowLeft' });
        expect(root.getAttribute('data-active-index')).toBe('0');
        expect(root.getAttribute('data-active-panel')).toBe('k1');
        expect(onPanelChange).toHaveBeenLastCalledWith(0, 'k1');

        // Next button advances to panel 2
        fireEvent.click(screen.getByRole('button', { name: '次のコマ' }));
        expect(root.getAttribute('data-active-index')).toBe('1');
        expect(root.getAttribute('data-active-panel')).toBe('k2');

        // Escape returns to full-page overview
        fireEvent.keyDown(root, { key: 'Escape' });
        expect(root.getAttribute('data-active-index')).toBe('-1');
        expect(root.getAttribute('data-active-panel')).toBe('overview');
    });
});
