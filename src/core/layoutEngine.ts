import type {
    BleedSpec,
    ComputedPageLayout,
    ComputedPanel,
    DividerRecord,
    LayoutNode,
    LogicalBleedEdge,
    PageLayoutOptions,
    PageSide,
    PanelNode,
    PhysicalEdge,
    Point,
    ReadingDirection,
    Rect,
    SplitNode,
} from './types';
import { clamp, sanitizeNonNegative, sanitizePositive, sanitizeRatios } from '../utils/validation';
import { PAPER_FORMATS, parseAspectRatio, resolvePageMargin } from './formats';
import {
    add,
    clipPolygonByHalfPlanes,
    insetPolygon,
    polygonArea,
    polygonBounds,
    polygonCentroid,
    polygonToClipPath,
    rectToPolygon,
    scale,
    type HalfPlane,
} from './geometry';
import { generatePanelBorderPaths } from './svgPaths';

interface TraversalContext {
    pageWidth: number;
    pageHeight: number;
    liveArea: Rect;
    readingDirection: ReadingDirection;
    pageSide: PageSide;
    rowGutter: number;
    columnGutter: number;
    defaultBorderWidth: number;
    defaultBorderColor: string;
    maxAngle: number;
    dividers: DividerRecord[];
    leaves: LeafRecord[];
    splitCounter: number;
}

interface LeafRecord {
    node: PanelNode;
    planes: HalfPlane[];
    outerEdges: Set<PhysicalEdge>;
}

const ALL_EDGES: readonly PhysicalEdge[] = ['top', 'bottom', 'left', 'right'];

function resolveBleedEdges(
    bleed: BleedSpec | undefined,
    outerEdges: Set<PhysicalEdge>,
    readingDirection: ReadingDirection,
    pageSide: PageSide,
): PhysicalEdge[] {
    if (!bleed) return [];

    const requested: LogicalBleedEdge[] =
        bleed === true ? ['all'] : typeof bleed === 'string' ? [bleed] : [...bleed];

    const resolved = new Set<PhysicalEdge>();

    const mapLogical = (edge: LogicalBleedEdge): PhysicalEdge[] => {
        switch (edge) {
            case 'all':
                return [...ALL_EDGES];
            case 'top':
            case 'bottom':
            case 'left':
            case 'right':
                return [edge];
            case 'start':
                return [readingDirection === 'rtl' ? 'right' : 'left'];
            case 'end':
                return [readingDirection === 'rtl' ? 'left' : 'right'];
            case 'gutter':
                if (pageSide === 'right') return ['left'];
                if (pageSide === 'left') return ['right'];
                return [readingDirection === 'rtl' ? 'left' : 'right'];
            case 'outer':
                if (pageSide === 'right') return ['right'];
                if (pageSide === 'left') return ['left'];
                return [readingDirection === 'rtl' ? 'right' : 'left'];
        }
    };

    for (const token of requested) {
        for (const physical of mapLogical(token)) {
            if (outerEdges.has(physical)) {
                resolved.add(physical);
            }
        }
    }

    return ALL_EDGES.filter((edge) => resolved.has(edge));
}

function collectPanelIds(node: LayoutNode): string[] {
    if (node.type === 'panel') return [node.id];
    const ids: string[] = [];
    for (const child of node.children) {
        ids.push(...collectPanelIds(child));
    }
    return ids;
}

function buildDividerGeometry(
    direction: 'vertical' | 'horizontal',
    bounds: Rect,
    positionOffset: number,
    angleDeg: number,
    readingDirection: ReadingDirection,
): { anchor: Point; normal: Point } {
    const rad = (angleDeg * Math.PI) / 180;
    if (direction === 'vertical') {
        const anchor: Point = {
            x: bounds.x + bounds.width / 2,
            y: bounds.y + positionOffset,
        };
        // Normal points downward (from upper tier to lower tier)
        const normal: Point = {
            x: -Math.sin(rad),
            y: Math.cos(rad),
        };
        return { anchor, normal };
    }

    // Horizontal split: separate columns in reading order
    const isRtl = readingDirection === 'rtl';
    const anchor: Point = {
        x: isRtl ? bounds.x + bounds.width - positionOffset : bounds.x + positionOffset,
        y: bounds.y + bounds.height / 2,
    };
    // Normal points from `before` panel toward `after` panel in reading direction
    const normal: Point = isRtl
        ? { x: -Math.cos(rad), y: -Math.sin(rad) }
        : { x: Math.cos(rad), y: Math.sin(rad) };
    return { anchor, normal };
}

function evaluateSplitSlices(
    parentPoly: readonly Point[],
    direction: 'vertical' | 'horizontal',
    ratios: readonly number[],
    angles: readonly number[],
    gutter: number,
    readingDirection: ReadingDirection,
): {
    slices: Point[][];
    planesPerChild: HalfPlane[][];
    dividerGeoms: { anchor: Point; normal: Point; angleDeg: number }[];
    valid: boolean;
} {
    const k = ratios.length;
    const bounds = polygonBounds(parentPoly);
    const totalSpan = direction === 'vertical' ? bounds.height : bounds.width;
    const safeGutter = Math.min(gutter, Math.max(0, (totalSpan - k * 14) / Math.max(1, k - 1)));
    const effectiveSpan = Math.max(1, totalSpan - (k - 1) * safeGutter);
    const ratioSum = ratios.reduce((acc, r) => acc + r, 0);

    const dividerGeoms: { anchor: Point; normal: Point; angleDeg: number }[] = [];
    let cumulative = 0;

    for (let i = 0; i < k - 1; i += 1) {
        cumulative += (effectiveSpan * ratios[i]) / ratioSum;
        const centerOffset = cumulative + i * safeGutter + safeGutter / 2;
        const angleDeg = angles[i] ?? 0;
        const geom = buildDividerGeometry(
            direction,
            bounds,
            centerOffset,
            angleDeg,
            readingDirection,
        );
        dividerGeoms.push({ ...geom, angleDeg });
    }

    const parentArea = polygonArea(parentPoly);
    const minSliceArea = Math.max(40, (parentArea / k) * 0.08);

    const slices: Point[][] = [];
    const planesPerChild: HalfPlane[][] = [];
    let valid = true;

    for (let i = 0; i < k; i += 1) {
        const childPlanes: HalfPlane[] = [];
        if (i > 0) {
            const prevDiv = dividerGeoms[i - 1];
            childPlanes.push({
                anchor: add(prevDiv.anchor, scale(prevDiv.normal, safeGutter / 2)),
                normal: prevDiv.normal,
                keepPositive: true,
            });
        }
        if (i < k - 1) {
            const nextDiv = dividerGeoms[i];
            childPlanes.push({
                anchor: add(nextDiv.anchor, scale(nextDiv.normal, -safeGutter / 2)),
                normal: nextDiv.normal,
                keepPositive: false,
            });
        }

        const clipped = clipPolygonByHalfPlanes(parentPoly, childPlanes);
        const area = polygonArea(clipped);
        const b = polygonBounds(clipped);
        if (clipped.length < 3 || area < minSliceArea || b.width < 12 || b.height < 12) {
            valid = false;
        }
        slices.push(clipped);
        planesPerChild.push(childPlanes);
    }

    return { slices, planesPerChild, dividerGeoms, valid };
}

function traverseNode(
    node: LayoutNode,
    currentPoly: readonly Point[],
    accumulatedPlanes: readonly HalfPlane[],
    outerEdges: Set<PhysicalEdge>,
    ctx: TraversalContext,
): void {
    if (node.type === 'panel') {
        ctx.leaves.push({
            node,
            planes: [...accumulatedPlanes],
            outerEdges: new Set(outerEdges),
        });
        return;
    }

    const split: SplitNode = node;
    const children = split.children;
    if (children.length === 0) return;
    if (children.length === 1) {
        traverseNode(children[0], currentPoly, accumulatedPlanes, outerEdges, ctx);
        return;
    }

    const k = children.length;
    const rawRatios = children.map((child, idx) => split.ratios?.[idx] ?? child.ratio ?? 1);
    const ratios = sanitizeRatios(rawRatios, k);
    const defaultGutter = split.direction === 'vertical' ? ctx.rowGutter : ctx.columnGutter;
    const gutter = sanitizeNonNegative(split.gutter, defaultGutter);

    const requestedAngles = Array.from({ length: k - 1 }, (_, i) =>
        clamp(split.angles?.[i] ?? 0, -ctx.maxAngle, ctx.maxAngle, 0),
    );

    // Dampen requested slant angles automatically if any slice would collapse or cross
    let appliedAngles = requestedAngles;
    let evaluation = evaluateSplitSlices(
        currentPoly,
        split.direction,
        ratios,
        appliedAngles,
        gutter,
        ctx.readingDirection,
    );

    if (!evaluation.valid && requestedAngles.some((a) => Math.abs(a) > 0.01)) {
        const scales = [0.85, 0.7, 0.55, 0.4, 0.25, 0.1, 0];
        for (const s of scales) {
            const candidate = requestedAngles.map((a) => Number((a * s).toFixed(2)));
            const testEval = evaluateSplitSlices(
                currentPoly,
                split.direction,
                ratios,
                candidate,
                gutter,
                ctx.readingDirection,
            );
            if (testEval.valid || s === 0) {
                appliedAngles = candidate;
                evaluation = testEval;
                break;
            }
        }
    }

    // Record divider geometry for visual QA & geometric contracts
    const splitId = split.id ?? `split-${++ctx.splitCounter}`;
    for (let i = 0; i < k - 1; i += 1) {
        const div = evaluation.dividerGeoms[i];
        ctx.dividers.push({
            id: `${splitId}-div-${i}`,
            direction: split.direction,
            requestedAngleDeg: requestedAngles[i],
            angleDeg: appliedAngles[i],
            expectedGutter: gutter,
            anchor: div.anchor,
            normal: div.normal,
            beforePanelIds: collectPanelIds(children[i]),
            afterPanelIds: collectPanelIds(children[i + 1]),
        });
    }

    const isRtl = ctx.readingDirection === 'rtl';

    for (let i = 0; i < k; i += 1) {
        const childOuter = new Set(outerEdges);
        if (split.direction === 'vertical') {
            if (i > 0) childOuter.delete('top');
            if (i < k - 1) childOuter.delete('bottom');
        } else if (isRtl) {
            // RTL: child 0 touches right outer edge; child k-1 touches left outer edge
            if (i > 0) childOuter.delete('right');
            if (i < k - 1) childOuter.delete('left');
        } else {
            // LTR: child 0 touches left outer edge; child k-1 touches right outer edge
            if (i > 0) childOuter.delete('left');
            if (i < k - 1) childOuter.delete('right');
        }

        const nextPlanes = [...accumulatedPlanes, ...evaluation.planesPerChild[i]];
        traverseNode(children[i], evaluation.slices[i], nextPlanes, childOuter, ctx);
    }
}

/**
 * Computes exact manga panel polygons, local/page clip-paths, bleed-adjusted trim edges,
 * reading order, and synchronized SVG border paths from a recursive BSP layout tree.
 */
export function computePageLayout(
    root: LayoutNode,
    options: PageLayoutOptions = {},
): ComputedPageLayout {
    const format = options.format ?? 'b5';
    const formatSpec = PAPER_FORMATS[format] ?? PAPER_FORMATS.b5;
    const aspectRatio = parseAspectRatio(options.aspectRatio, format);
    const referenceWidth = sanitizePositive(options.referenceWidth, 120, 600);
    const pageWidth = referenceWidth;
    const pageHeight = pageWidth / aspectRatio;

    const readingDirection: ReadingDirection = options.readingDirection ?? 'rtl';
    const pageSide: PageSide = options.pageSide ?? 'single';
    const rowGutter = sanitizeNonNegative(options.rowGutter, formatSpec.defaultRowGutter);
    const columnGutter = sanitizeNonNegative(options.columnGutter, formatSpec.defaultColumnGutter);
    const borderWidth = sanitizeNonNegative(options.borderWidth, 3);
    const borderColor = options.borderColor ?? '#111111';
    const maxAngle = clamp(options.maxAngle ?? 26, 0, 35, 26);

    const margin = resolvePageMargin(
        options.margin,
        formatSpec.defaultMargin,
        pageSide,
        readingDirection,
    );

    const safeMarginLeft = Math.min(margin.left, pageWidth * 0.25);
    const safeMarginRight = Math.min(margin.right, pageWidth * 0.25);
    const safeMarginTop = Math.min(margin.top, pageHeight * 0.25);
    const safeMarginBottom = Math.min(margin.bottom, pageHeight * 0.25);

    const liveArea: Rect = {
        x: safeMarginLeft,
        y: safeMarginTop,
        width: Math.max(40, pageWidth - safeMarginLeft - safeMarginRight),
        height: Math.max(40, pageHeight - safeMarginTop - safeMarginBottom),
    };

    const ctx: TraversalContext = {
        pageWidth,
        pageHeight,
        liveArea,
        readingDirection,
        pageSide,
        rowGutter,
        columnGutter,
        defaultBorderWidth: borderWidth,
        defaultBorderColor: borderColor,
        maxAngle,
        dividers: [],
        leaves: [],
        splitCounter: 0,
    };

    const initialPoly = rectToPolygon(liveArea);
    traverseNode(root, initialPoly, [], new Set(ALL_EDGES), ctx);

    const pageRect: Rect = { x: 0, y: 0, width: pageWidth, height: pageHeight };

    const panels: ComputedPanel[] = ctx.leaves.map((leaf, index) => {
        const bleedEdges = resolveBleedEdges(
            leaf.node.bleed,
            leaf.outerEdges,
            readingDirection,
            pageSide,
        );

        // Expand initial rectangle to trim edges only on active bleed sides,
        // then replay internal divider half-planes so slanted gutters extend seamlessly.
        const startX = bleedEdges.includes('left') ? 0 : liveArea.x;
        const startY = bleedEdges.includes('top') ? 0 : liveArea.y;
        const endX = bleedEdges.includes('right') ? pageWidth : liveArea.x + liveArea.width;
        const endY = bleedEdges.includes('bottom') ? pageHeight : liveArea.y + liveArea.height;

        const baseRect: Rect = {
            x: startX,
            y: startY,
            width: Math.max(1, endX - startX),
            height: Math.max(1, endY - startY),
        };

        const finalPoly = clipPolygonByHalfPlanes(rectToPolygon(baseRect), leaf.planes);
        const bounds = polygonBounds(finalPoly);
        const boundsPercent: Rect = {
            x: (bounds.x / pageWidth) * 100,
            y: (bounds.y / pageHeight) * 100,
            width: (bounds.width / pageWidth) * 100,
            height: (bounds.height / pageHeight) * 100,
        };
        const centroid = polygonCentroid(finalPoly);
        const area = polygonArea(finalPoly);

        // Pick a guaranteed interior top-right anchor for reading-order badges even on acute slants
        const minSide = Math.min(bounds.width, bounds.height);
        const safeInset = Math.min(20, Math.max(8, minSide * 0.18));
        const innerSafePoly = insetPolygon(finalPoly, safeInset);
        let badgePoint: Point = centroid;
        if (innerSafePoly.length >= 3) {
            let bestScore = -Infinity;
            for (const pt of innerSafePoly) {
                const score = pt.x - pt.y;
                if (score > bestScore) {
                    bestScore = score;
                    badgePoint = pt;
                }
            }
        }
        const badgeAnchorPercent: Point = {
            x: (badgePoint.x / pageWidth) * 100,
            y: (badgePoint.y / pageHeight) * 100,
        };

        const panelBorderStyle = leaf.node.borderStyle ?? 'solid';
        const panelBorderWidth = sanitizeNonNegative(leaf.node.borderWidth, borderWidth);
        const panelBorderColor = leaf.node.borderColor ?? borderColor;
        const panelBorderRadius = sanitizeNonNegative(leaf.node.borderRadius, 0);

        const borderPaths = generatePanelBorderPaths({
            panelId: leaf.node.id,
            polygon: finalPoly,
            bleedEdges,
            pageWidth,
            pageHeight,
            borderStyle: panelBorderStyle,
            borderWidth: panelBorderWidth,
            borderRadius: panelBorderRadius,
        });

        return {
            id: leaf.node.id,
            readingOrder: index + 1,
            polygon: finalPoly,
            bounds,
            boundsPercent,
            centroid,
            badgeAnchorPercent,
            area,
            clipPathLocal: polygonToClipPath(finalPoly, bounds),
            clipPathPage: polygonToClipPath(finalPoly, pageRect),
            bleedEdges,
            borderStyle: panelBorderStyle,
            borderWidth: panelBorderWidth,
            borderColor: panelBorderColor,
            borderRadius: panelBorderRadius,
            background: leaf.node.background,
            paperTheme: leaf.node.paperTheme,
            label: leaf.node.label,
            borderPaths,
        };
    });

    return {
        width: pageWidth,
        height: pageHeight,
        aspectRatio,
        readingDirection,
        pageSide,
        liveArea,
        rowGutter,
        columnGutter,
        panels,
        dividers: ctx.dividers,
    };
}
