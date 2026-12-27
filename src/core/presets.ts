import type { LayoutNode, PageLayoutOptions, PaperTheme } from './types';

export interface MangaLayoutPreset {
    id: string;
    name: string;
    nameJa: string;
    description: string;
    paperTheme: PaperTheme;
    options: PageLayoutOptions;
    layout: LayoutNode;
    panelIds: readonly string[];
}

export interface SpreadPreset {
    id: string;
    name: string;
    nameJa: string;
    description: string;
    rightPage: MangaLayoutPreset;
    leftPage: MangaLayoutPreset;
}

export const MANGA_PRESETS = {
    /** Classic Japanese 4-koma vertical strip */
    yonkoma: {
        id: 'yonkoma',
        name: 'Classic Yonkoma (4-Panel Strip)',
        nameJa: '王道4コマ',
        description: 'Four equal vertical beats (Ki-Sho-Ten-Ketsu) with balanced side margins.',
        paperTheme: 'white',
        options: {
            format: 'yonkoma',
            readingDirection: 'rtl',
            rowGutter: 18,
            columnGutter: 10,
            margin: 22,
            borderWidth: 3,
        },
        layout: {
            type: 'split',
            direction: 'vertical',
            ratios: [1, 1, 1, 1],
            children: [
                { type: 'panel', id: 'ki', label: '起 (Setup)' },
                { type: 'panel', id: 'sho', label: '承 (Development)' },
                { type: 'panel', id: 'ten', label: '転 (Twist)' },
                { type: 'panel', id: 'ketsu', label: '結 (Punchline)' },
            ],
        },
        panelIds: ['ki', 'sho', 'ten', 'ketsu'],
    },

    /** Standard 3-tier shonen/seinen page with asymmetrical row/column gutters */
    classicThreeTier: {
        id: 'classicThreeTier',
        name: 'Classic 3-Tier Page',
        nameJa: '王道3段5コマ',
        description:
            'Establishing top tier, two conversational beats in the middle, and a punchy bottom pair.',
        paperTheme: 'white',
        options: {
            format: 'b5',
            readingDirection: 'rtl',
            rowGutter: 18,
            columnGutter: 8,
            margin: 20,
            borderWidth: 3,
        },
        layout: {
            type: 'split',
            direction: 'vertical',
            ratios: [1.15, 1, 0.95],
            children: [
                { type: 'panel', id: 'p1', bleed: ['top', 'start', 'end'], label: 'Establishing' },
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1.15, 1],
                    children: [
                        { type: 'panel', id: 'p2', label: 'Dialogue Right' },
                        { type: 'panel', id: 'p3', label: 'Reaction Left' },
                    ],
                },
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [0.85, 1.35],
                    children: [
                        { type: 'panel', id: 'p4', label: 'Beat' },
                        { type: 'panel', id: 'p5', bleed: ['bottom', 'end'], label: 'Turn' },
                    ],
                },
            ],
        },
        panelIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
    },

    /** High-energy shonen action page with parallel-offset slanted gutters */
    actionDiagonal: {
        id: 'actionDiagonal',
        name: 'Action Diagonal Slashes',
        nameJa: '斜めアクション割り',
        description:
            'Slanted tiers and angled column cuts with exact normal-offset uniform gutters.',
        paperTheme: 'white',
        options: {
            format: 'b5',
            readingDirection: 'rtl',
            rowGutter: 18,
            columnGutter: 10,
            margin: 18,
            borderWidth: 3.5,
        },
        layout: {
            type: 'split',
            direction: 'vertical',
            ratios: [1.05, 1.25, 0.9],
            angles: [-5, 4],
            children: [
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1.3, 1],
                    angles: [10],
                    children: [
                        { type: 'panel', id: 'p1', bleed: ['top', 'start'], label: 'Strike Setup' },
                        { type: 'panel', id: 'p2', bleed: ['top'], label: 'Eyes Flash' },
                    ],
                },
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [0.9, 1.4],
                    angles: [-12],
                    children: [
                        { type: 'panel', id: 'p3', label: 'Counter' },
                        { type: 'panel', id: 'p4', bleed: ['end'], label: 'Impact Blow' },
                    ],
                },
                {
                    type: 'panel',
                    id: 'p5',
                    bleed: ['bottom', 'start', 'end'],
                    label: 'Aftershock Wide',
                },
            ],
        },
        panelIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
    },

    /** Build-up 3 small beats leading into a massive full-bleed climax panel */
    dramaticClimax: {
        id: 'dramaticClimax',
        name: 'Dramatic Climax Drop',
        nameJa: 'タメからの大ゴマぶち抜き',
        description: 'Three rapid setup panels on top dropping into a 65% full-bleed hero shot.',
        paperTheme: 'white',
        options: {
            format: 'b5',
            readingDirection: 'rtl',
            rowGutter: 20,
            columnGutter: 8,
            margin: 20,
            borderWidth: 3,
        },
        layout: {
            type: 'split',
            direction: 'vertical',
            ratios: [0.65, 1.55],
            angles: [-3],
            children: [
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1, 1, 1],
                    angles: [6, 6],
                    children: [
                        { type: 'panel', id: 'p1', label: 'Beat 1' },
                        { type: 'panel', id: 'p2', label: 'Beat 2' },
                        { type: 'panel', id: 'p3', label: 'Beat 3' },
                    ],
                },
                {
                    type: 'panel',
                    id: 'p4',
                    bleed: ['bottom', 'start', 'end'],
                    borderStyle: 'none',
                    label: 'Full-Bleed Climax',
                },
            ],
        },
        panelIds: ['p1', 'p2', 'p3', 'p4'],
    },

    /** Commercial irregular nested split (tall right hero + stacked left beats) */
    nestedIrregular: {
        id: 'nestedIrregular',
        name: 'Nested Irregular (L-Stack)',
        nameJa: '変則入れ子コマ割り',
        description:
            'Recursive BSP split combining a tall right vertical hero panel with stacked sub-panels on the left.',
        paperTheme: 'white',
        options: {
            format: 'b5',
            readingDirection: 'rtl',
            rowGutter: 18,
            columnGutter: 9,
            margin: 20,
            borderWidth: 3,
        },
        layout: {
            type: 'split',
            direction: 'vertical',
            ratios: [1.55, 0.85],
            children: [
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1.1, 1],
                    angles: [4],
                    children: [
                        {
                            type: 'panel',
                            id: 'p1',
                            bleed: ['top', 'start'],
                            label: 'Tall Vertical Hero',
                        },
                        {
                            type: 'split',
                            direction: 'vertical',
                            ratios: [1, 1.15],
                            angles: [-4],
                            children: [
                                { type: 'panel', id: 'p2', label: 'Upper Inset' },
                                { type: 'panel', id: 'p3', label: 'Lower Reaction' },
                            ],
                        },
                    ],
                },
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1.4, 0.9],
                    children: [
                        { type: 'panel', id: 'p4', label: 'Wide Resolution' },
                        { type: 'panel', id: 'p5', bleed: ['bottom', 'end'], label: 'Cliffhanger' },
                    ],
                },
            ],
        },
        panelIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
    },

    /** Flashback / dark noir page with black paper gutters and soft/rough borders */
    flashbackNoir: {
        id: 'flashbackNoir',
        name: 'Flashback Dark Gutter',
        nameJa: '黒バック回想ページ',
        description:
            'Black paper background with dashed and rough-ink borders for flashbacks and psychological scenes.',
        paperTheme: 'dark',
        options: {
            format: 'b5',
            readingDirection: 'rtl',
            rowGutter: 22,
            columnGutter: 12,
            margin: 24,
            borderWidth: 2.5,
            borderColor: '#f8fafc',
        },
        layout: {
            type: 'split',
            direction: 'vertical',
            ratios: [0.95, 1.2, 0.95],
            children: [
                {
                    type: 'panel',
                    id: 'p1',
                    borderStyle: 'dashed',
                    background: '#1e293b',
                    label: 'Memory Entry',
                },
                {
                    type: 'split',
                    direction: 'horizontal',
                    ratios: [1, 1.25],
                    angles: [-6],
                    children: [
                        {
                            type: 'panel',
                            id: 'p2',
                            borderStyle: 'rough',
                            background: '#0f172a',
                            label: 'Whisper',
                        },
                        {
                            type: 'panel',
                            id: 'p3',
                            borderStyle: 'double',
                            background: '#1e293b',
                            label: 'Core Memory',
                        },
                    ],
                },
                {
                    type: 'panel',
                    id: 'p4',
                    bleed: ['bottom', 'start', 'end'],
                    borderStyle: 'none',
                    background: '#020617',
                    label: 'Fade Out',
                },
            ],
        },
        panelIds: ['p1', 'p2', 'p3', 'p4'],
    },

    /** Shojo / emotional open layout with frameless full-height figure panel and rounded beats */
    shojoOpen: {
        id: 'shojoOpen',
        name: 'Shojo Open & Emotional',
        nameJa: '少女漫画風・開放コマ割り',
        description:
            'Frameless full-height emotional character column paired with soft rounded story beats.',
        paperTheme: 'cream',
        options: {
            format: 'tankobon',
            readingDirection: 'rtl',
            rowGutter: 20,
            columnGutter: 12,
            margin: 18,
            borderWidth: 2,
        },
        layout: {
            type: 'split',
            direction: 'horizontal',
            ratios: [1.05, 1.2],
            children: [
                {
                    type: 'panel',
                    id: 'p1',
                    bleed: ['top', 'bottom', 'start'],
                    borderStyle: 'none',
                    label: 'Frameless Figure',
                },
                {
                    type: 'split',
                    direction: 'vertical',
                    ratios: [0.95, 1.15, 0.95],
                    children: [
                        {
                            type: 'panel',
                            id: 'p2',
                            borderStyle: 'rounded',
                            borderRadius: 14,
                            label: 'Close-Up',
                        },
                        { type: 'panel', id: 'p3', borderStyle: 'solid', label: 'Confession' },
                        {
                            type: 'panel',
                            id: 'p4',
                            borderStyle: 'rounded',
                            borderRadius: 14,
                            label: 'Bloom',
                        },
                    ],
                },
            ],
        },
        panelIds: ['p1', 'p2', 'p3', 'p4'],
    },

    /** Unified double-page Shonen battle spread crossing the spine with one continuous diagonal slash */
    unifiedSpreadBattle: {
        id: 'unifiedSpreadBattle',
        name: 'Unified Battle Double-Spread',
        nameJa: '見開きぶち抜き斜め決戦（統合2P）',
        description:
            'True continuous 2-page spread canvas: right-side setup column sliced diagonally across the binding spine into a massive full-bleed climax.',
        paperTheme: 'white',
        options: {
            format: 'spread-b5',
            readingDirection: 'rtl',
            rowGutter: 18,
            columnGutter: 10,
            margin: 22,
            borderWidth: 3.5,
        },
        layout: {
            type: 'split',
            direction: 'horizontal',
            ratios: [0.58, 1.42],
            angles: [9],
            children: [
                {
                    type: 'split',
                    direction: 'vertical',
                    ratios: [0.95, 1.15, 0.9],
                    angles: [-5, 4],
                    children: [
                        {
                            type: 'panel',
                            id: 'setup1',
                            bleed: ['top', 'start'],
                            borderStyle: 'pen',
                            label: 'Tense Breath',
                        },
                        {
                            type: 'panel',
                            id: 'setup2',
                            borderStyle: 'shattered',
                            label: 'Blade Draw',
                        },
                        {
                            type: 'panel',
                            id: 'setup3',
                            bleed: ['bottom', 'start'],
                            borderStyle: 'pen',
                            label: 'Step Forward',
                        },
                    ],
                },
                {
                    type: 'split',
                    direction: 'vertical',
                    ratios: [1.55, 0.65],
                    angles: [-4],
                    children: [
                        {
                            type: 'panel',
                            id: 'heroSpread',
                            bleed: ['top', 'end'],
                            borderStyle: 'pen',
                            label: 'Spine-Crossing Climax Slash',
                        },
                        {
                            type: 'split',
                            direction: 'horizontal',
                            ratios: [1.1, 0.9],
                            angles: [10],
                            children: [
                                {
                                    type: 'panel',
                                    id: 'aftermath',
                                    bleed: ['bottom'],
                                    borderStyle: 'pen',
                                    label: 'Shockwave',
                                },
                                {
                                    type: 'panel',
                                    id: 'reaction',
                                    bleed: ['bottom', 'end'],
                                    borderStyle: 'pen',
                                    label: 'Final Glare',
                                },
                            ],
                        },
                    ],
                },
            ],
        },
        panelIds: ['setup1', 'setup2', 'setup3', 'heroSpread', 'aftermath', 'reaction'],
    },
} as const satisfies Record<string, MangaLayoutPreset>;

export type MangaPresetName = keyof typeof MANGA_PRESETS;

export const SPREAD_PRESETS = {
    climaxSpread: {
        id: 'climaxSpread',
        name: 'Climax Double-Page Spread',
        nameJa: '見開きクライマックス',
        description:
            'Right page builds tension with slanted cuts; left page opens into a full-bleed payoff.',
        rightPage: {
            ...MANGA_PRESETS.actionDiagonal,
            options: {
                ...MANGA_PRESETS.actionDiagonal.options,
                pageSide: 'right',
            },
        },
        leftPage: {
            ...MANGA_PRESETS.dramaticClimax,
            options: {
                ...MANGA_PRESETS.dramaticClimax.options,
                pageSide: 'left',
            },
        },
    },
} as const satisfies Record<string, SpreadPreset>;
