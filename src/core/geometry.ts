import type { Point, Rect } from './types';

export const GEOM_EPS = 1e-5;

export interface HalfPlane {
    anchor: Point;
    /** Unit normal pointing from the `before` half toward the `after` half */
    normal: Point;
    /** If true, keeps `(p - anchor) · normal >= 0`; otherwise keeps `<= 0` */
    keepPositive: boolean;
}

export function dot(a: Point, b: Point): number {
    return a.x * b.x + a.y * b.y;
}

export function sub(a: Point, b: Point): Point {
    return { x: a.x - b.x, y: a.y - b.y };
}

export function add(a: Point, b: Point): Point {
    return { x: a.x + b.x, y: a.y + b.y };
}

export function scale(v: Point, s: number): Point {
    return { x: v.x * s, y: v.y * s };
}

export function length(v: Point): number {
    return Math.hypot(v.x, v.y);
}

export function normalize(v: Point): Point {
    const len = length(v);
    if (len < GEOM_EPS) return { x: 1, y: 0 };
    return { x: v.x / len, y: v.y / len };
}

export function distance(a: Point, b: Point): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

export function rectToPolygon(rect: Rect): Point[] {
    return [
        { x: rect.x, y: rect.y },
        { x: rect.x + rect.width, y: rect.y },
        { x: rect.x + rect.width, y: rect.y + rect.height },
        { x: rect.x, y: rect.y + rect.height },
    ];
}

export function signedArea(polygon: readonly Point[]): number {
    if (polygon.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < polygon.length; i += 1) {
        const a = polygon[i];
        const b = polygon[(i + 1) % polygon.length];
        sum += a.x * b.y - b.x * a.y;
    }
    return sum / 2;
}

export function polygonArea(polygon: readonly Point[]): number {
    return Math.abs(signedArea(polygon));
}

export function ensureClockwise(polygon: readonly Point[]): Point[] {
    const copy = polygon.map((p) => ({ x: p.x, y: p.y }));
    // In screen coordinates (Y down), positive signedArea is visually clockwise.
    if (signedArea(copy) < 0) {
        copy.reverse();
    }
    return copy;
}

export function cleanPolygon(polygon: readonly Point[], eps = 1e-3): Point[] {
    if (polygon.length === 0) return [];
    const deduped: Point[] = [];
    for (const p of polygon) {
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        const prev = deduped[deduped.length - 1];
        if (!prev || distance(prev, p) > eps) {
            deduped.push({ x: p.x, y: p.y });
        }
    }
    if (deduped.length > 1 && distance(deduped[0], deduped[deduped.length - 1]) <= eps) {
        deduped.pop();
    }
    if (deduped.length < 3) return [];

    // Remove collinear vertices so CSS clip-path and SVG paths stay minimal
    const simplified: Point[] = [];
    const n = deduped.length;
    for (let i = 0; i < n; i += 1) {
        const prev = deduped[(i - 1 + n) % n];
        const curr = deduped[i];
        const next = deduped[(i + 1) % n];
        const v1 = sub(curr, prev);
        const v2 = sub(next, curr);
        const cross = Math.abs(v1.x * v2.y - v1.y * v2.x);
        const lenProd = length(v1) * length(v2);
        if (lenProd > eps && cross / lenProd > 1e-4) {
            simplified.push(curr);
        }
    }
    return simplified.length >= 3 ? ensureClockwise(simplified) : [];
}

/**
 * Sutherland-Hodgman clip of a convex polygon against a single half-plane.
 */
export function clipPolygonByHalfPlane(polygon: readonly Point[], plane: HalfPlane): Point[] {
    if (polygon.length < 3) return [];
    const output: Point[] = [];

    const evalSigned = (p: Point): number => {
        const raw = dot(sub(p, plane.anchor), plane.normal);
        return plane.keepPositive ? raw : -raw;
    };

    for (let i = 0; i < polygon.length; i += 1) {
        const curr = polygon[i];
        const prev = polygon[(i - 1 + polygon.length) % polygon.length];
        const dCurr = evalSigned(curr);
        const dPrev = evalSigned(prev);
        const currIn = dCurr >= -GEOM_EPS;
        const prevIn = dPrev >= -GEOM_EPS;

        if (currIn !== prevIn) {
            const denom = dPrev - dCurr;
            if (Math.abs(denom) > 1e-9) {
                const t = dPrev / denom;
                output.push({
                    x: prev.x + (curr.x - prev.x) * t,
                    y: prev.y + (curr.y - prev.y) * t,
                });
            }
        }
        if (currIn) {
            output.push(curr);
        }
    }

    return cleanPolygon(output);
}

export function clipPolygonByHalfPlanes(
    polygon: readonly Point[],
    planes: readonly HalfPlane[],
): Point[] {
    let current = cleanPolygon(polygon);
    for (const plane of planes) {
        if (current.length < 3) return [];
        current = clipPolygonByHalfPlane(current, plane);
    }
    return current;
}

export function polygonBounds(polygon: readonly Point[]): Rect {
    if (polygon.length === 0) {
        return { x: 0, y: 0, width: 0, height: 0 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of polygon) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
    }
    return {
        x: minX,
        y: minY,
        width: Math.max(0, maxX - minX),
        height: Math.max(0, maxY - minY),
    };
}

export function polygonCentroid(polygon: readonly Point[]): Point {
    const area2 = signedArea(polygon) * 2;
    if (Math.abs(area2) < GEOM_EPS || polygon.length < 3) {
        const b = polygonBounds(polygon);
        return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    }
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < polygon.length; i += 1) {
        const a = polygon[i];
        const b = polygon[(i + 1) % polygon.length];
        const cross = a.x * b.y - b.x * a.y;
        cx += (a.x + b.x) * cross;
        cy += (a.y + b.y) * cross;
    }
    const factor = 1 / (3 * area2);
    return { x: cx * factor, y: cy * factor };
}

/**
 * Exact inward parallel edge offset for any convex polygon (used for double borders).
 * Shifts every edge inward by `distance` along its inward normal and clips successively.
 */
export function insetPolygon(polygon: readonly Point[], offset: number): Point[] {
    const cw = cleanPolygon(polygon);
    if (cw.length < 3 || offset <= 0) return cw;

    const planes: HalfPlane[] = [];
    for (let i = 0; i < cw.length; i += 1) {
        const a = cw[i];
        const b = cw[(i + 1) % cw.length];
        const edge = sub(b, a);
        const edgeLen = length(edge);
        if (edgeLen < GEOM_EPS) continue;
        // For clockwise polygon in Y-down screen space, inward normal is (-dy, dx) / len
        const inwardNormal = { x: -edge.y / edgeLen, y: edge.x / edgeLen };
        const shiftedAnchor = add(a, scale(inwardNormal, offset));
        planes.push({
            anchor: shiftedAnchor,
            normal: inwardNormal,
            keepPositive: true,
        });
    }

    return clipPolygonByHalfPlanes(cw, planes);
}

/**
 * Checks whether a polygon is strictly convex (all turns share the same winding sign).
 */
export function isConvexPolygon(polygon: readonly Point[]): boolean {
    if (polygon.length < 3) return false;
    let sign = 0;
    for (let i = 0; i < polygon.length; i += 1) {
        const a = polygon[i];
        const b = polygon[(i + 1) % polygon.length];
        const c = polygon[(i + 2) % polygon.length];
        const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
        if (Math.abs(cross) > 1e-4) {
            const currSign = cross > 0 ? 1 : -1;
            if (sign === 0) sign = currSign;
            else if (sign !== currSign) return false;
        }
    }
    return sign !== 0;
}

function segmentsProperlyIntersect(a1: Point, a2: Point, b1: Point, b2: Point): boolean {
    const orient = (p: Point, q: Point, r: Point) =>
        (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    const o1 = orient(a1, a2, b1);
    const o2 = orient(a1, a2, b2);
    const o3 = orient(b1, b2, a1);
    const o4 = orient(b1, b2, a2);
    return o1 * o2 < -1e-4 && o3 * o4 < -1e-4;
}

export function isSelfIntersecting(polygon: readonly Point[]): boolean {
    const n = polygon.length;
    if (n < 4) return false;
    for (let i = 0; i < n; i += 1) {
        const a1 = polygon[i];
        const a2 = polygon[(i + 1) % n];
        for (let j = i + 2; j < n; j += 1) {
            if (i === 0 && j === n - 1) continue;
            const b1 = polygon[j];
            const b2 = polygon[(j + 1) % n];
            if (segmentsProperlyIntersect(a1, a2, b1, b2)) return true;
        }
    }
    return false;
}

/**
 * Measures the exact perpendicular gap between two sets of panels separated by a divider normal.
 */
export function measureNormalGutter(
    beforePolygons: readonly (readonly Point[])[],
    afterPolygons: readonly (readonly Point[])[],
    anchor: Point,
    normal: Point,
): number {
    let maxBefore = -Infinity;
    for (const poly of beforePolygons) {
        for (const p of poly) {
            const proj = dot(sub(p, anchor), normal);
            if (proj > maxBefore) maxBefore = proj;
        }
    }
    let minAfter = Infinity;
    for (const poly of afterPolygons) {
        for (const p of poly) {
            const proj = dot(sub(p, anchor), normal);
            if (proj < minAfter) minAfter = proj;
        }
    }
    if (!Number.isFinite(maxBefore) || !Number.isFinite(minAfter)) return 0;
    return minAfter - maxBefore;
}

export function formatNumber(n: number, decimals = 3): string {
    const rounded = Number(n.toFixed(decimals));
    return Object.is(rounded, -0) ? '0' : String(rounded);
}

export function polygonToClipPath(polygon: readonly Point[], referenceRect: Rect): string {
    if (polygon.length < 3 || referenceRect.width <= GEOM_EPS || referenceRect.height <= GEOM_EPS) {
        return 'none';
    }
    const coords = polygon
        .map((p) => {
            const px = ((p.x - referenceRect.x) / referenceRect.width) * 100;
            const py = ((p.y - referenceRect.y) / referenceRect.height) * 100;
            return `${formatNumber(px, 3)}% ${formatNumber(py, 3)}%`;
        })
        .join(', ');
    return `polygon(${coords})`;
}
