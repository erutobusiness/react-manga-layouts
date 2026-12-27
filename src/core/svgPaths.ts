import type { PanelBorderStyle, PhysicalEdge, Point } from './types';
import {
    add,
    distance,
    formatNumber,
    insetPolygon,
    length,
    normalize,
    scale,
    sub,
} from './geometry';

const EDGE_TOLERANCE = 0.75;

interface EdgeBounds {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}

function isPointOnEdge(p: Point, edge: PhysicalEdge, bounds: EdgeBounds): boolean {
    switch (edge) {
        case 'top':
            return p.y <= bounds.minY + EDGE_TOLERANCE;
        case 'bottom':
            return p.y >= bounds.maxY - EDGE_TOLERANCE;
        case 'left':
            return p.x <= bounds.minX + EDGE_TOLERANCE;
        case 'right':
            return p.x >= bounds.maxX - EDGE_TOLERANCE;
    }
}

function classifyDominantEdge(a: Point, b: Point): PhysicalEdge {
    const edge = sub(b, a);
    const len = length(edge);
    if (len < 1e-5) return 'top';
    // Clockwise polygon in Y-down screen coordinates -> outward normal is (dy, -dx) / len
    const outX = edge.y / len;
    const outY = -edge.x / len;
    if (Math.abs(outY) >= Math.abs(outX)) {
        return outY < 0 ? 'top' : 'bottom';
    }
    return outX < 0 ? 'left' : 'right';
}

function isSegmentOmitted(
    a: Point,
    b: Point,
    bleedEdges: readonly PhysicalEdge[],
    openEdges: readonly PhysicalEdge[],
    bounds: EdgeBounds,
): boolean {
    for (const edge of bleedEdges) {
        if (isPointOnEdge(a, edge, bounds) && isPointOnEdge(b, edge, bounds)) {
            return true;
        }
    }
    if (openEdges.length > 0) {
        const dominant = classifyDominantEdge(a, b);
        if (openEdges.includes(dominant)) {
            return true;
        }
    }
    return false;
}

interface EdgeChain {
    points: Point[];
    closed: boolean;
}

function extractDrawableChains(
    polygon: readonly Point[],
    bleedEdges: readonly PhysicalEdge[],
    openEdges: readonly PhysicalEdge[],
    bounds: EdgeBounds,
): EdgeChain[] {
    const n = polygon.length;
    if (n < 3) return [];

    const drawFlags: boolean[] = [];
    let allDrawable = true;
    let anyDrawable = false;

    for (let i = 0; i < n; i += 1) {
        const a = polygon[i];
        const b = polygon[(i + 1) % n];
        const omitted = isSegmentOmitted(a, b, bleedEdges, openEdges, bounds);
        const draw = !omitted;
        drawFlags.push(draw);
        if (!draw) allDrawable = false;
        if (draw) anyDrawable = true;
    }

    if (!anyDrawable) return [];
    if (allDrawable) {
        return [{ points: polygon.map((p) => ({ x: p.x, y: p.y })), closed: true }];
    }

    let startIdx = 0;
    for (let i = 0; i < n; i += 1) {
        if (drawFlags[i] && !drawFlags[(i - 1 + n) % n]) {
            startIdx = i;
            break;
        }
    }

    const chains: EdgeChain[] = [];
    let current: Point[] | null = null;

    for (let step = 0; step < n; step += 1) {
        const idx = (startIdx + step) % n;
        const a = polygon[idx];
        const b = polygon[(idx + 1) % n];
        if (drawFlags[idx]) {
            if (!current) {
                current = [
                    { x: a.x, y: a.y },
                    { x: b.x, y: b.y },
                ];
            } else {
                current.push({ x: b.x, y: b.y });
            }
        } else if (current) {
            chains.push({ points: current, closed: false });
            current = null;
        }
    }
    if (current) {
        chains.push({ points: current, closed: false });
    }

    return chains;
}

function hashSeed(input: string): number {
    let h = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function deterministicNoise(seed: number, index: number): number {
    let x = (seed ^ Math.imul(index + 1, 2654435761)) >>> 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) / 0xffffffff) * 2 - 1;
}

function chainToStraightPath(chain: EdgeChain): string {
    const pts = chain.points;
    if (pts.length < 2) return '';
    const cmds = [`M ${formatNumber(pts[0].x, 2)} ${formatNumber(pts[0].y, 2)}`];
    for (let i = 1; i < pts.length; i += 1) {
        cmds.push(`L ${formatNumber(pts[i].x, 2)} ${formatNumber(pts[i].y, 2)}`);
    }
    if (chain.closed) cmds.push('Z');
    return cmds.join(' ');
}

/**
 * Authentic Japanese G-pen ruled ink borders: each drawn segment extends slightly past
 * interior corners (subtle 1.2–1.8u hand-ruled overshoot) with ultra-subtle midpoint hand bow.
 */
function chainToPenPaths(chain: EdgeChain, seedKey: string, overshoot: number): string[] {
    const pts = chain.points;
    const n = pts.length;
    if (n < 2) return [];
    const segCount = chain.closed ? n : n - 1;
    const seed = hashSeed(seedKey);
    const paths: string[] = [];

    for (let i = 0; i < segCount; i += 1) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const edge = sub(b, a);
        const edgeLen = length(edge);
        if (edgeLen < 1) continue;
        const dir = normalize(edge);
        const normal = { x: -dir.y, y: dir.x };
        const startOvershoot = chain.closed || i > 0 ? overshoot : 0;
        const endOvershoot = chain.closed || i < segCount - 1 ? overshoot : 0;

        const pStart = sub(a, scale(dir, startOvershoot));
        const pEnd = add(b, scale(dir, endOvershoot));
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const bow = deterministicNoise(seed, i) * 0.45;
        const ctrl = add(mid, scale(normal, bow));

        paths.push(
            `M ${formatNumber(pStart.x, 2)} ${formatNumber(pStart.y, 2)} Q ${formatNumber(ctrl.x, 2)} ${formatNumber(ctrl.y, 2)} ${formatNumber(pEnd.x, 2)} ${formatNumber(pEnd.y, 2)}`,
        );
    }

    return paths;
}

function chainToRoundedPath(chain: EdgeChain, radius: number): string {
    const pts = chain.points;
    const n = pts.length;
    if (n < 3 || radius <= 0) return chainToStraightPath(chain);

    if (chain.closed) {
        const cmds: string[] = [];
        for (let i = 0; i < n; i += 1) {
            const prev = pts[(i - 1 + n) % n];
            const curr = pts[i];
            const next = pts[(i + 1) % n];
            const dPrev = distance(curr, prev);
            const dNext = distance(curr, next);
            const r = Math.min(radius, dPrev * 0.3, dNext * 0.3);
            const before = add(curr, scale(sub(prev, curr), r / Math.max(dPrev, 1e-5)));
            const after = add(curr, scale(sub(next, curr), r / Math.max(dNext, 1e-5)));
            if (i === 0) {
                cmds.push(`M ${formatNumber(before.x, 2)} ${formatNumber(before.y, 2)}`);
            } else {
                cmds.push(`L ${formatNumber(before.x, 2)} ${formatNumber(before.y, 2)}`);
            }
            cmds.push(
                `Q ${formatNumber(curr.x, 2)} ${formatNumber(curr.y, 2)} ${formatNumber(after.x, 2)} ${formatNumber(after.y, 2)}`,
            );
        }
        cmds.push('Z');
        return cmds.join(' ');
    }

    const cmds: string[] = [`M ${formatNumber(pts[0].x, 2)} ${formatNumber(pts[0].y, 2)}`];
    for (let i = 1; i < n - 1; i += 1) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const next = pts[i + 1];
        const dPrev = distance(curr, prev);
        const dNext = distance(curr, next);
        const r = Math.min(radius, dPrev * 0.3, dNext * 0.3);
        const before = add(curr, scale(sub(prev, curr), r / Math.max(dPrev, 1e-5)));
        const after = add(curr, scale(sub(next, curr), r / Math.max(dNext, 1e-5)));
        cmds.push(`L ${formatNumber(before.x, 2)} ${formatNumber(before.y, 2)}`);
        cmds.push(
            `Q ${formatNumber(curr.x, 2)} ${formatNumber(curr.y, 2)} ${formatNumber(after.x, 2)} ${formatNumber(after.y, 2)}`,
        );
    }
    const last = pts[n - 1];
    cmds.push(`L ${formatNumber(last.x, 2)} ${formatNumber(last.y, 2)}`);
    return cmds.join(' ');
}

function chainToRoughInkPath(chain: EdgeChain, seedKey: string, amplitude = 1.15): string {
    const pts = chain.points;
    const n = pts.length;
    if (n < 2) return '';
    const seed = hashSeed(seedKey);
    const segCount = chain.closed ? n : n - 1;
    const cmds: string[] = [`M ${formatNumber(pts[0].x, 2)} ${formatNumber(pts[0].y, 2)}`];
    let noiseCursor = 0;

    for (let i = 0; i < segCount; i += 1) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const edge = sub(b, a);
        const edgeLen = length(edge);
        if (edgeLen < 1) {
            cmds.push(`L ${formatNumber(b.x, 2)} ${formatNumber(b.y, 2)}`);
            continue;
        }
        const normal = { x: -edge.y / edgeLen, y: edge.x / edgeLen };
        const steps = Math.max(3, Math.min(24, Math.round(edgeLen / 18)));

        for (let s = 1; s < steps; s += 1) {
            const t = s / steps;
            const envelope = Math.sin(Math.PI * t);
            // Two-frequency hand tremor for expressive psychological manga lines
            const lowFreq = Math.sin(t * Math.PI * 3 + seed) * 0.45;
            const highFreq = deterministicNoise(seed, noiseCursor++) * 0.75;
            const jitter = (lowFreq + highFreq) * amplitude * envelope;
            const base = { x: a.x + edge.x * t, y: a.y + edge.y * t };
            const p = add(base, scale(normal, jitter));
            cmds.push(`L ${formatNumber(p.x, 2)} ${formatNumber(p.y, 2)}`);
        }
        cmds.push(`L ${formatNumber(b.x, 2)} ${formatNumber(b.y, 2)}`);
    }
    if (chain.closed) cmds.push('Z');
    return cmds.join(' ');
}

/**
 * Shattered / fractured manga panel frame: sharp impact notches and inward fracture cracks.
 */
function chainToShatteredPaths(chain: EdgeChain, seedKey: string, borderWidth: number): string[] {
    const pts = chain.points;
    const n = pts.length;
    if (n < 2) return [];
    const seed = hashSeed(seedKey);
    const segCount = chain.closed ? n : n - 1;
    const mainCmds: string[] = [`M ${formatNumber(pts[0].x, 2)} ${formatNumber(pts[0].y, 2)}`];
    const crackPaths: string[] = [];

    for (let i = 0; i < segCount; i += 1) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const edge = sub(b, a);
        const edgeLen = length(edge);
        if (edgeLen < 42) {
            mainCmds.push(`L ${formatNumber(b.x, 2)} ${formatNumber(b.y, 2)}`);
            continue;
        }
        const dir = normalize(edge);
        const inward = { x: -dir.y, y: dir.x };
        const notchT = 0.35 + ((deterministicNoise(seed, i * 3) + 1) / 2) * 0.3;
        const notchHalf = Math.min(8, edgeLen * 0.045);
        const notchDepth = Math.max(6, borderWidth * 2.4);

        const c = add(a, scale(edge, notchT));
        const pPre = sub(c, scale(dir, notchHalf));
        const pTip = add(c, scale(inward, notchDepth));
        const pPost = add(c, scale(dir, notchHalf));

        mainCmds.push(`L ${formatNumber(pPre.x, 2)} ${formatNumber(pPre.y, 2)}`);
        mainCmds.push(`L ${formatNumber(pTip.x, 2)} ${formatNumber(pTip.y, 2)}`);
        mainCmds.push(`L ${formatNumber(pPost.x, 2)} ${formatNumber(pPost.y, 2)}`);
        mainCmds.push(`L ${formatNumber(b.x, 2)} ${formatNumber(b.y, 2)}`);

        // Secondary sharp fracture spur extending inward
        const spurMid = add(
            pTip,
            add(
                scale(inward, notchDepth * 0.9),
                scale(dir, deterministicNoise(seed, i * 3 + 1) * 8),
            ),
        );
        const spurEnd = add(
            spurMid,
            add(
                scale(inward, notchDepth * 0.8),
                scale(dir, deterministicNoise(seed, i * 3 + 2) * 10),
            ),
        );
        crackPaths.push(
            `M ${formatNumber(pTip.x, 2)} ${formatNumber(pTip.y, 2)} L ${formatNumber(spurMid.x, 2)} ${formatNumber(spurMid.y, 2)} L ${formatNumber(spurEnd.x, 2)} ${formatNumber(spurEnd.y, 2)}`,
        );
    }

    if (chain.closed) mainCmds.push('Z');
    return [mainCmds.join(' '), ...crackPaths];
}

export interface GenerateBorderPathsOptions {
    panelId: string;
    polygon: readonly Point[];
    bleedEdges: readonly PhysicalEdge[];
    openEdges?: readonly PhysicalEdge[];
    pageWidth: number;
    pageHeight: number;
    borderStyle: PanelBorderStyle;
    borderWidth: number;
    borderRadius: number;
}

export function generatePanelBorderPaths(options: GenerateBorderPathsOptions): string[] {
    const {
        panelId,
        polygon,
        bleedEdges,
        openEdges = [],
        pageWidth,
        pageHeight,
        borderStyle,
        borderWidth,
        borderRadius,
    } = options;

    if (
        borderStyle === 'none' ||
        borderStyle === 'fade' ||
        borderWidth <= 0 ||
        polygon.length < 3
    ) {
        return [];
    }

    const pageBounds: EdgeBounds = { minX: 0, minY: 0, maxX: pageWidth, maxY: pageHeight };
    const chains = extractDrawableChains(polygon, bleedEdges, openEdges, pageBounds);
    if (chains.length === 0) return [];

    if (borderStyle === 'pen') {
        const overshoot = Math.min(2.2, Math.max(1.1, borderWidth * 0.55));
        return chains
            .flatMap((c, idx) => chainToPenPaths(c, `${panelId}:pen:${idx}`, overshoot))
            .filter(Boolean);
    }

    if (borderStyle === 'rounded') {
        const radius = borderRadius > 0 ? borderRadius : 12;
        return chains.map((c) => chainToRoundedPath(c, radius)).filter(Boolean);
    }

    if (borderStyle === 'rough') {
        return chains
            .map((c, idx) =>
                chainToRoughInkPath(
                    c,
                    `${panelId}:rough:${idx}`,
                    Math.max(0.95, borderWidth * 0.38),
                ),
            )
            .filter(Boolean);
    }

    if (borderStyle === 'shattered') {
        return chains
            .flatMap((c, idx) => chainToShatteredPaths(c, `${panelId}:shatter:${idx}`, borderWidth))
            .filter(Boolean);
    }

    const outerPaths = chains.map(chainToStraightPath).filter(Boolean);

    if (borderStyle === 'double') {
        const innerOffset = Math.max(4, borderWidth * 2.2);
        const innerPoly = insetPolygon(polygon, innerOffset);
        if (innerPoly.length >= 3) {
            const innerBounds: EdgeBounds = {
                minX: innerOffset,
                minY: innerOffset,
                maxX: pageWidth - innerOffset,
                maxY: pageHeight - innerOffset,
            };
            const innerChains = extractDrawableChains(
                innerPoly,
                bleedEdges,
                openEdges,
                innerBounds,
            );
            const innerPaths = innerChains.map(chainToStraightPath).filter(Boolean);
            return [...outerPaths, ...innerPaths];
        }
    }

    return outerPaths;
}
