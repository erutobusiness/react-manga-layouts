import type React from 'react';

/**
 * Numeric validation and sanitization helpers shared across the layout engine and components.
 * Invalid values (NaN, Infinity, negative sizes) fall back cleanly rather than throwing.
 */

export const clamp = (value: number, min: number, max: number, fallback = min): number => {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
};

export const sanitizeNonNegative = (value: number | undefined, fallback = 0): number => {
    if (value === undefined || !Number.isFinite(value) || value < 0) return fallback;
    return value;
};

export const sanitizePositive = (
    value: number | undefined,
    min: number,
    fallback: number,
): number => {
    if (value === undefined || !Number.isFinite(value)) return fallback;
    return value < min ? min : value;
};

export const sanitizeRatios = (ratios: readonly number[] | undefined, count: number): number[] => {
    if (count <= 0) return [];
    const result: number[] = [];
    for (let i = 0; i < count; i += 1) {
        const raw = ratios?.[i];
        result.push(raw !== undefined && Number.isFinite(raw) && raw > 0 ? raw : 1);
    }
    return result;
};

/**
 * Merges an internal ref object with an optional React 19 consumer `ref` prop.
 */
export function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null): void {
    if (!ref) return;
    if (typeof ref === 'function') {
        ref(value);
    } else {
        (ref as { current: T | null }).current = value;
    }
}

export function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
    return (node) => {
        for (const r of refs) {
            assignRef(r, node);
        }
    };
}
