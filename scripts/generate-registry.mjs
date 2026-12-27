import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'r');
const BASE_URL = 'https://erutobusiness.github.io/react-manga-layouts/r';

const readSrc = (relPath) =>
    fs.readFileSync(path.join(ROOT, 'src', relPath), 'utf8').replace(/\r\n/g, '\n');

const makeFiles = (relPaths) =>
    relPaths.map((rel) => ({
        path: `components/manga-layouts/${rel}`,
        type: rel.startsWith('core/') || rel.startsWith('utils/') || rel.startsWith('context/')
            ? 'registry:lib'
            : 'registry:component',
        target: `components/manga-layouts/${rel}`,
        content: readSrc(rel),
    }));

const CORE_FILES = [
    'utils/validation.ts',
    'core/types.ts',
    'core/formats.ts',
    'core/geometry.ts',
    'core/svgPaths.ts',
    'core/layoutEngine.ts',
    'core/presets.ts',
    'core/index.ts',
];

const PAGE_FILES = [
    ...CORE_FILES,
    'context/MangaLayoutContext.tsx',
    'components/KomaSplit/KomaSplit.tsx',
    'components/KomaSplit/KomaLayers.module.css',
    'components/KomaSplit/KomaBreakout.tsx',
    'components/KomaSplit/index.ts',
    'components/MangaPage/MangaPage.module.css',
    'components/MangaPage/MangaPage.tsx',
    'components/MangaPage/index.ts',
];

const SPREAD_FILES = [
    ...PAGE_FILES,
    'components/MangaSpread/MangaSpread.module.css',
    'components/MangaSpread/MangaSpread.tsx',
    'components/MangaSpread/index.ts',
];

const GUIDED_FILES = [
    ...PAGE_FILES,
    'components/GuidedReader/useKomaReader.ts',
    'components/GuidedReader/GuidedReader.module.css',
    'components/GuidedReader/GuidedReader.tsx',
    'components/GuidedReader/index.ts',
];

const WEBTOON_FILES = [
    'utils/validation.ts',
    'components/Webtoon/Webtoon.module.css',
    'components/Webtoon/WebtoonStrip.tsx',
    'components/Webtoon/WebtoonBeat.tsx',
    'components/Webtoon/index.ts',
];

const TEMPLATE_FILES = [
    ...PAGE_FILES,
    'components/MangaTemplate/MangaTemplate.tsx',
    'components/MangaTemplate/index.ts',
];

const READER_FILES = [
    ...SPREAD_FILES,
    'components/GuidedReader/useKomaReader.ts',
    'components/GuidedReader/GuidedReader.module.css',
    'components/GuidedReader/GuidedReader.tsx',
    'components/GuidedReader/index.ts',
    'components/Webtoon/Webtoon.module.css',
    'components/Webtoon/WebtoonStrip.tsx',
    'components/Webtoon/WebtoonBeat.tsx',
    'components/Webtoon/index.ts',
    'components/MangaReader/MangaReader.module.css',
    'components/MangaReader/MangaReader.tsx',
    'components/MangaReader/index.ts',
];

const ITEMS = [
    {
        name: 'core',
        type: 'registry:lib',
        title: 'Pure Manga Geometry Core',
        description:
            'Framework-agnostic TypeScript BSP split engine with exact normal-offset diagonal gutters, full-bleed trim extensions, inscribed safe content rects, half-clipped breakout planes, 9 SVG border generators, and 8 commercial presets.',
        files: CORE_FILES,
    },
    {
        name: 'manga-page',
        type: 'registry:component',
        title: 'MangaPage + 5-Layer Breakouts & Cut-Ins',
        description:
            'Five-layer Japanese manga page grid (MangaPage, KomaTier, KomaSplit, KomaFrame, KomaBreakout with half-clip & SVG dilation white backing, 6-shape KomaInset, KomaCutIn, print paper textures, and manuscript tombo guides).',
        files: PAGE_FILES,
    },
    {
        name: 'manga-spread',
        type: 'registry:component',
        title: 'MangaSpread (Double-Page Spread)',
        description:
            'RTL/LTR double-page manga spread with realistic spine fold shading, layered physical book fore-edges, automatic gutter-bleed mapping, and responsive fallback.',
        files: SPREAD_FILES,
    },
    {
        name: 'guided-reader',
        type: 'registry:component',
        title: 'GuidedReader & useKomaReader',
        description:
            'Panel-by-panel Guided View zoom-and-pan manga reader with spotlight dimming and RTL/LTR keyboard controls.',
        files: GUIDED_FILES,
    },
    {
        name: 'manga-template',
        type: 'registry:component',
        title: 'MangaTemplate & Commercial Presets',
        description:
            'Data-driven manga page renderer with 8 built-in Japanese commercial presets including yonkoma, diagonal action, dark flashback, and unified spine-crossing battle spread.',
        files: TEMPLATE_FILES,
    },
    {
        name: 'webtoon',
        type: 'registry:component',
        title: 'Webtoon Vertical-Scroll System',
        description:
            'Vertical-scroll Webtoon suite (WebtoonStrip, WebtoonBeat, WebtoonLayer, WebtoonBridge, WebtoonStickyScene, WebtoonDialogueRail) with S-curve alignment, proportional pacing, sticky scrollytelling, and CSS Scroll-Driven Animations.',
        files: WEBTOON_FILES,
    },
    {
        name: 'manga-reader',
        type: 'registry:component',
        title: 'MangaReader (Integrated All-in-One Reader)',
        description:
            'All-in-one reader switching live between 3D page-turn spreads, single page, continuous vertical Webtoon scroll, and Guided View with live paper texture switching.',
        files: READER_FILES,
    },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

const indexItems = [];
for (const item of ITEMS) {
    const payload = {
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        name: item.name,
        type: item.type,
        title: item.title,
        description: item.description,
        dependencies: [],
        files: makeFiles(item.files),
    };
    fs.writeFileSync(
        path.join(OUT_DIR, `${item.name}.json`),
        JSON.stringify(payload, null, 2) + '\n',
    );
    indexItems.push({
        name: item.name,
        type: item.type,
        title: item.title,
        description: item.description,
        url: `${BASE_URL}/${item.name}.json`,
    });
}

const registryIndex = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'react-manga-layouts',
    homepage: 'https://erutobusiness.github.io/react-manga-layouts/',
    items: indexItems,
};
fs.writeFileSync(
    path.join(OUT_DIR, 'registry.json'),
    JSON.stringify(registryIndex, null, 2) + '\n',
);

console.log(`Generated shadcn registry: ${indexItems.length} items -> public/r/registry.json`);
