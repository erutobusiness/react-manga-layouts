import type { PageMargin, PageSide, PaperFormat, ReadingDirection } from './types';
import { sanitizeNonNegative } from '../utils/validation';

export interface PaperFormatSpec {
    name: string;
    /** Width divided by height */
    aspectRatio: number;
    defaultReferenceWidth: number;
    defaultMargin: number;
    /** Optional asymmetric commercial inner-frame margins (top/bottom vs sides) */
    defaultMarginX?: number;
    defaultMarginY?: number;
    defaultRowGutter: number;
    defaultColumnGutter: number;
    isUnifiedSpread?: boolean;
}

export const PAPER_FORMATS: Record<PaperFormat, PaperFormatSpec> = {
    /** Japanese manga magazine manuscript (B5: 182 × 257 mm) */
    b5: {
        name: 'B5 Magazine',
        aspectRatio: 182 / 257,
        defaultReferenceWidth: 600,
        defaultMargin: 22,
        defaultMarginX: 28,
        defaultMarginY: 22,
        defaultRowGutter: 18,
        defaultColumnGutter: 8,
    },
    /** Commercial magazine manuscript trim ratio (220 × 310 mm trim, 180 × 270 mm inner frame) */
    'b4-commercial': {
        name: 'Commercial B4 Trim',
        aspectRatio: 220 / 310,
        defaultReferenceWidth: 600,
        defaultMargin: 24,
        defaultMarginX: 54,
        defaultMarginY: 54,
        defaultRowGutter: 18,
        defaultColumnGutter: 8,
    },
    /** Standard A4 sheet (210 × 297 mm) */
    a4: {
        name: 'A4',
        aspectRatio: 210 / 297,
        defaultReferenceWidth: 600,
        defaultMargin: 22,
        defaultRowGutter: 18,
        defaultColumnGutter: 8,
    },
    /** Wide-ban / Doujinshi A5 (148 × 210 mm) */
    a5: {
        name: 'A5',
        aspectRatio: 148 / 210,
        defaultReferenceWidth: 600,
        defaultMargin: 20,
        defaultRowGutter: 16,
        defaultColumnGutter: 8,
    },
    /** Shinsho Tankobon paperback (112 × 174 mm) */
    tankobon: {
        name: 'Tankobon (Shinsho)',
        aspectRatio: 112 / 174,
        defaultReferenceWidth: 600,
        defaultMargin: 20,
        defaultMarginX: 26,
        defaultMarginY: 22,
        defaultRowGutter: 16,
        defaultColumnGutter: 7,
    },
    /** B6 / Shiroku-ban seinen manga (128 × 182 mm) */
    shiroku: {
        name: 'B6 / Seinen',
        aspectRatio: 128 / 182,
        defaultReferenceWidth: 600,
        defaultMargin: 20,
        defaultRowGutter: 16,
        defaultColumnGutter: 8,
    },
    /** Classic vertical 4-koma strip */
    yonkoma: {
        name: 'Yonkoma Strip',
        aspectRatio: 0.42,
        defaultReferenceWidth: 600,
        defaultMargin: 24,
        defaultRowGutter: 18,
        defaultColumnGutter: 10,
    },
    /** Square social card (1:1) */
    square: {
        name: 'Square (1:1)',
        aspectRatio: 1,
        defaultReferenceWidth: 600,
        defaultMargin: 18,
        defaultRowGutter: 14,
        defaultColumnGutter: 8,
    },
    /** Widescreen cinematic frame (16:10) */
    wide: {
        name: 'Widescreen (16:10)',
        aspectRatio: 16 / 10,
        defaultReferenceWidth: 800,
        defaultMargin: 18,
        defaultRowGutter: 14,
        defaultColumnGutter: 10,
    },
    /** Unified B5 double-page spread (364 × 257 mm) for continuous spine-crossing cuts */
    'spread-b5': {
        name: 'Unified B5 Spread (2P)',
        aspectRatio: 364 / 257,
        defaultReferenceWidth: 1200,
        defaultMargin: 24,
        defaultMarginX: 30,
        defaultMarginY: 24,
        defaultRowGutter: 20,
        defaultColumnGutter: 10,
        isUnifiedSpread: true,
    },
    /** Unified Tankobon double-page spread (224 × 174 mm) */
    'spread-tankobon': {
        name: 'Unified Tankobon Spread (2P)',
        aspectRatio: 224 / 174,
        defaultReferenceWidth: 1200,
        defaultMargin: 22,
        defaultMarginX: 28,
        defaultMarginY: 24,
        defaultRowGutter: 18,
        defaultColumnGutter: 9,
        isUnifiedSpread: true,
    },
};

export function parseAspectRatio(
    aspectRatio: number | string | undefined,
    format: PaperFormat = 'b5',
): number {
    if (typeof aspectRatio === 'number' && Number.isFinite(aspectRatio) && aspectRatio > 0) {
        return Math.min(4, Math.max(0.2, aspectRatio));
    }
    if (typeof aspectRatio === 'string') {
        const trimmed = aspectRatio.trim();
        if (trimmed in PAPER_FORMATS) {
            return PAPER_FORMATS[trimmed as PaperFormat].aspectRatio;
        }
        const slashParts = trimmed.split('/').map((part) => Number(part.trim()));
        if (
            slashParts.length === 2 &&
            Number.isFinite(slashParts[0]) &&
            Number.isFinite(slashParts[1]) &&
            slashParts[0] > 0 &&
            slashParts[1] > 0
        ) {
            return Math.min(4, Math.max(0.2, slashParts[0] / slashParts[1]));
        }
        const parsed = Number(trimmed);
        if (Number.isFinite(parsed) && parsed > 0) {
            return Math.min(4, Math.max(0.2, parsed));
        }
    }
    return PAPER_FORMATS[format]?.aspectRatio ?? PAPER_FORMATS.b5.aspectRatio;
}

export interface ResolvedMargin {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

export function resolvePageMargin(
    margin: PageMargin | undefined,
    fallbackX: number,
    fallbackY: number,
    pageSide: PageSide,
    readingDirection: ReadingDirection,
): ResolvedMargin {
    if (margin === undefined) {
        return { top: fallbackY, right: fallbackX, bottom: fallbackY, left: fallbackX };
    }
    if (typeof margin === 'number') {
        const safe = sanitizeNonNegative(margin, fallbackX);
        return { top: safe, right: safe, bottom: safe, left: safe };
    }

    const baseTop = sanitizeNonNegative(margin.top, fallbackY);
    const baseBottom = sanitizeNonNegative(margin.bottom, fallbackY);

    let gutterSide: 'left' | 'right' = readingDirection === 'rtl' ? 'left' : 'right';
    let outerSide: 'left' | 'right' = readingDirection === 'rtl' ? 'right' : 'left';
    if (pageSide === 'right') {
        gutterSide = 'left';
        outerSide = 'right';
    } else if (pageSide === 'left') {
        gutterSide = 'right';
        outerSide = 'left';
    }

    const leftDefault =
        gutterSide === 'left'
            ? sanitizeNonNegative(margin.gutter, fallbackX)
            : sanitizeNonNegative(margin.outer, fallbackX);
    const rightDefault =
        outerSide === 'right'
            ? sanitizeNonNegative(margin.outer, fallbackX)
            : sanitizeNonNegative(margin.gutter, fallbackX);

    return {
        top: baseTop,
        bottom: baseBottom,
        left: margin.left !== undefined ? sanitizeNonNegative(margin.left, fallbackX) : leftDefault,
        right:
            margin.right !== undefined
                ? sanitizeNonNegative(margin.right, fallbackX)
                : rightDefault,
    };
}
