import type { EdgeInsets, HalfPlaneSpec, PhysicalEdge, Point, Rect } from './types';

export const GEOM_EPS = 1e-5;

export type HalfPlane = HalfPlaneSpec;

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
 * Exact inward parallel edge offset for any convex polygon (used for double borders and safe anchors).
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
 * Checks whether a point lies inside or on the boundary of a clockwise convex polygon.
 */
export function pointInConvexPolygon(point: Point, polygon: readonly Point[], eps = 1e-2): boolean {
    const cw = ensureClockwise(polygon);
    if (cw.length < 3) return false;
    for (let i = 0; i < cw.length; i += 1) {
        const a = cw[i];
        const b = cw[(i + 1) % cw.length];
        // In screen Y-down coordinates, clockwise edges keep interior points at cross >= 0
        const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
        if (cross < -eps) return false;
    }
    return true;
}

function horizontalSpanAtY(polygon: readonly Point[], y: number): [number, number] | null {
    let minX = Infinity;
    let maxX = -Infinity;
    const n = polygon.length;
    for (let i = 0; i < n; i += 1) {
        const a = polygon[i];
        const b = polygon[(i + 1) % n];
        if (Math.abs(a.y - b.y) < GEOM_EPS) {
            if (Math.abs(y - a.y) <= 1e-2) {
                minX = Math.min(minX, a.x, b.x);
                maxX = Math.max(maxX, a.x, b.x);
            }
            continue;
        }
        const lo = Math.min(a.y, b.y);
        const hi = Math.max(a.y, b.y);
        if (y >= lo - GEOM_EPS && y <= hi + GEOM_EPS) {
            const t = (y - a.y) / (b.y - a.y);
            const x = a.x + (b.x - a.x) * t;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
        }
    }
    if (!Number.isFinite(minX) || !Number.isFinite(maxX) || maxX < minX) return null;
    return [minX, maxX];
}

/**
 * Finds a near-maximal axis-aligned safe content rectangle strictly inside a convex polygon.
 * Guarantees all 4 corners lie inside the slanted panel so text/UI placed with `safeContent`
 * never gets sliced off by diagonal panel borders.
 */
export function computeInscribedRect(
    polygon: readonly Point[],
    bounds?: Rect,
): { rect: Rect; paddingPercent: EdgeInsets } {
    const b = bounds ?? polygonBounds(polygon);
    if (polygon.length < 3 || b.width <= GEOM_EPS || b.height <= GEOM_EPS) {
        return {
            rect: b,
            paddingPercent: { top: 0, right: 0, bottom: 0, left: 0 },
        };
    }

    // Fast path: axis-aligned rectangle already fills 100% of its bounds
    if (polygon.length === 4 && Math.abs(polygonArea(polygon) - b.width * b.height) <= 0.5) {
        return {
            rect: b,
            paddingPercent: { top: 0, right: 0, bottom: 0, left: 0 },
        };
    }

    // Sample vertical bands (top/bottom pairs) and take intersection of horizontal spans
    const steps = 16;
    const ys: number[] = [];
    for (let i = 0; i <= steps; i += 1) {
        ys.push(b.y + (b.height * i) / steps);
    }
    const spans = ys.map((y) => horizontalSpanAtY(polygon, y));

    let bestArea = -1;
    let bestRect: Rect = {
        x: b.x + b.width * 0.25,
        y: b.y + b.height * 0.25,
        width: b.width * 0.5,
        height: b.height * 0.5,
    };

    for (let i = 0; i < steps; i += 1) {
        const sTop = spans[i];
        if (!sTop) continue;
        let left = sTop[0];
        let right = sTop[1];
        for (let j = i + 1; j <= steps; j += 1) {
            const sCur = spans[j];
            if (!sCur) break;
            left = Math.max(left, sCur[0]);
            right = Math.min(right, sCur[1]);
            const w = right - left;
            const h = ys[j] - ys[i];
            if (w <= 1 || h <= 1) continue;
            const area = w * h;
            if (area > bestArea) {
                bestArea = area;
                bestRect = { x: left, y: ys[i], width: w, height: h };
            }
        }
    }

    const padLeft = Math.max(0, Math.min(45, ((bestRect.x - b.x) / b.width) * 100));
    const padRight = Math.max(
        0,
        Math.min(45, ((b.x + b.width - (bestRect.x + bestRect.width)) / b.width) * 100),
    );
    const padTop = Math.max(0, Math.min(45, ((bestRect.y - b.y) / b.height) * 100));
    const padBottom = Math.max(
        0,
        Math.min(45, ((b.y + b.height - (bestRect.y + bestRect.height)) / b.height) * 100),
    );

    return {
        rect: bestRect,
        paddingPercent: {
            top: Number(padTop.toFixed(2)),
            right: Number(padRight.toFixed(2)),
            bottom: Number(padBottom.toFixed(2)),
            left: Number(padLeft.toFixed(2)),
        },
    };
}

/**
 * Computes a half-clipped breakout polygon in full-page coordinates.
 * Escaped edges extend far outside the page canvas while non-escaped edges remain strictly
 * clipped along the parent panel's actual (including slanted) boundaries.
 */
export function computeBreakoutClipPathPage(
    polygon: readonly Point[],
    pageWidth: number,
    pageHeight: number,
    escapeEdges: readonly PhysicalEdge[],
): string {
    if (escapeEdges.length >= 4 || polygon.length < 3) {
        return 'none';
    }
    const cw = ensureClockwise(polygon);
    const escapeSet = new Set(escapeEdges);

    // Oversized canvas so breakout content escaping specified edges is never truncated
    const padX = pageWidth * 0.6;
    const padY = pageHeight * 0.6;
    const bigRect: Rect = {
        x: -padX,
        y: -padY,
        width: pageWidth + padX * 2,
        height: pageHeight + padY * 2,
    };

    const retainedPlanes: HalfPlane[] = [];
    for (let i = 0; i < cw.length; i += 1) {
        const a = cw[i];
        const b = cw[(i + 1) % cw.length];
        const edge = sub(b, a);
        const edgeLen = length(edge);
        if (edgeLen < GEOM_EPS) continue;
        // Outward normal for clockwise edge in Y-down screen space is (dy, -dx) / len
        const outNormal = { x: edge.y / edgeLen, y: -edge.x / edgeLen };
        // Classify the dominant outward facing direction of this panel edge
        let dominant: PhysicalEdge;
        if (Math.abs(outNormal.y) >= Math.abs(outNormal.x)) {
            dominant = outNormal.y < 0 ? 'top' : 'bottom';
        } else {
            dominant = outNormal.x < 0 ? 'left' : 'right';
        }

        if (!escapeSet.has(dominant)) {
            // Keep interior side of this edge (inward normal = -outNormal)
            retainedPlanes.push({
                anchor: a,
                normal: { x: -outNormal.x, y: -outNormal.y },
                keepPositive: true,
            });
        }
    }

    if (retainedPlanes.length === 0) return 'none';
    const clipped = clipPolygonByHalfPlanes(rectToPolygon(bigRect), retainedPlanes);
    if (clipped.length < 3) return 'none';

    return polygonToClipPath(clipped, { x: 0, y: 0, width: pageWidth, height: pageHeight });
}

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
