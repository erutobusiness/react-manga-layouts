import type { PanelBorderStyle, PhysicalEdge, Point } from './types';
import { add, distance, formatNumber, insetPolygon, length, scale, sub } from './geometry';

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

function isSegmentBled(
    a: Point,
    b: Point,
    bleedEdges: readonly PhysicalEdge[],
    bounds: EdgeBounds,
): boolean {
    for (const edge of bleedEdges) {
        if (isPointOnEdge(a, edge, bounds) && isPointOnEdge(b, edge, bounds)) {
            return true;
        }
    }
    return false;
}

interface EdgeChain {
    points: Point[];
    closed: boolean;
}

/**
 * Splits a polygon into contiguous chains of non-bleed edges.
 * If no edge is bled, returns a single closed chain so SVG joins all corners cleanly.
 */
function extractDrawableChains(
    polygon: readonly Point[],
    bleedEdges: readonly PhysicalEdge[],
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
        const bled = isSegmentBled(a, b, bleedEdges, bounds);
        const draw = !bled;
        drawFlags.push(draw);
        if (!draw) allDrawable = false;
        if (draw) anyDrawable = true;
    }

    if (!anyDrawable) return [];
    if (allDrawable) {
        return [{ points: polygon.map((p) => ({ x: p.x, y: p.y })), closed: true }];
    }

    // Find a false->true transition to start cleanly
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

function chainToRoughInkPath(chain: EdgeChain, seedKey: string, amplitude = 0.85): string {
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
        const steps = Math.max(2, Math.min(20, Math.round(edgeLen / 22)));

        for (let s = 1; s < steps; s += 1) {
            const t = s / steps;
            const envelope = Math.sin(Math.PI * t);
            const jitter = deterministicNoise(seed, noiseCursor++) * amplitude * envelope;
            const base = { x: a.x + edge.x * t, y: a.y + edge.y * t };
            const p = add(base, scale(normal, jitter));
            cmds.push(`L ${formatNumber(p.x, 2)} ${formatNumber(p.y, 2)}`);
        }
        cmds.push(`L ${formatNumber(b.x, 2)} ${formatNumber(b.y, 2)}`);
    }
    if (chain.closed) cmds.push('Z');
    return cmds.join(' ');
}

export interface GenerateBorderPathsOptions {
    panelId: string;
    polygon: readonly Point[];
    bleedEdges: readonly PhysicalEdge[];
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
        pageWidth,
        pageHeight,
        borderStyle,
        borderWidth,
        borderRadius,
    } = options;

    if (borderStyle === 'none' || borderWidth <= 0 || polygon.length < 3) {
        return [];
    }

    const pageBounds: EdgeBounds = { minX: 0, minY: 0, maxX: pageWidth, maxY: pageHeight };
    const chains = extractDrawableChains(polygon, bleedEdges, pageBounds);
    if (chains.length === 0) return [];

    if (borderStyle === 'rounded') {
        const radius = borderRadius > 0 ? borderRadius : 12;
        return chains.map((c) => chainToRoundedPath(c, radius)).filter(Boolean);
    }

    if (borderStyle === 'rough') {
        return chains
            .map((c, idx) =>
                chainToRoughInkPath(c, `${panelId}:${idx}`, Math.max(0.7, borderWidth * 0.3)),
            )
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
            const innerChains = extractDrawableChains(innerPoly, bleedEdges, innerBounds);
            const innerPaths = innerChains.map(chainToStraightPath).filter(Boolean);
            return [...outerPaths, ...innerPaths];
        }
    }

    return outerPaths;
}
