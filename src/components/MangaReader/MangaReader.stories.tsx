import type { Meta, StoryObj } from '@storybook/react';
import { MANGA_PRESETS, MangaReader, type MangaReaderPage } from '../../index';
import {
    ClimaxImpactSpreadArt,
    KatanaFlashArt,
    RainFlashbackArt,
    ShonenRooftopArt,
} from '../../stories/artwork/MangaArtwork';

const meta = {
    title: 'Reading Modes/MangaReader',
    component: MangaReader,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component:
                    'All-in-one manga reader with live switching between 3D page-turn double spreads (`bookEdge` + `spineShadow`), single page, continuous vertical scroll, and Guided View, plus live print paper texture switching.',
            },
        },
    },
    tags: ['autodocs'],
} satisfies Meta<typeof MangaReader>;

export default meta;
type Story = StoryObj<typeof meta>;

const CHAPTER_PAGES: MangaReaderPage[] = [
    {
        id: 'ch1-p1',
        title: '1ページ目 — 対峙',
        layout: MANGA_PRESETS.classicThreeTier.layout,
        pageProps: { showReadingOrderBadges: true },
        panels: {
            p1: <ShonenRooftopArt />,
            p2: <KatanaFlashArt />,
            p3: <RainFlashbackArt />,
            p4: <KatanaFlashArt dark />,
            p5: <ShonenRooftopArt />,
        },
    },
    {
        id: 'ch1-p2',
        title: '2ページ目 — 抜刀',
        layout: MANGA_PRESETS.actionDiagonal.layout,
        pageProps: { showReadingOrderBadges: true },
        panels: {
            p1: <KatanaFlashArt />,
            p2: <KatanaFlashArt dark />,
            p3: <RainFlashbackArt />,
            p4: <ClimaxImpactSpreadArt />,
            p5: <ShonenRooftopArt />,
        },
    },
    {
        id: 'ch1-p3',
        title: '3ページ目 — 回想',
        layout: MANGA_PRESETS.flashbackNoir.layout,
        pageProps: { paperTheme: 'dark', showReadingOrderBadges: true },
        panels: {
            p1: <RainFlashbackArt />,
            p2: <KatanaFlashArt dark />,
            p3: <RainFlashbackArt />,
            p4: <ShonenRooftopArt />,
        },
    },
    {
        id: 'ch1-p4',
        title: '4ページ目 — 決着',
        layout: MANGA_PRESETS.dramaticClimax.layout,
        pageProps: { showReadingOrderBadges: true },
        panels: {
            p1: <KatanaFlashArt />,
            p2: <KatanaFlashArt dark />,
            p3: <RainFlashbackArt />,
            p4: <ClimaxImpactSpreadArt />,
        },
    },
];

export const IntegratedChapterReader: Story = {
    args: {
        title: '第1話「月夜の抜刀」',
        pages: CHAPTER_PAGES,
        initialMode: 'spread',
        readingDirection: 'rtl',
        paperTexture: 'magazine',
        pageTurnStyle: 'flip',
        spineShadow: true,
        bookEdge: true,
    },
};

export const PaperTexturesShowcase: Story = {
    args: {
        pages: CHAPTER_PAGES.slice(0, 2),
        initialMode: 'spread',
        paperTexture: 'newsprint',
        bookEdge: true,
        spineShadow: true,
        title: '紙質・小口厚み比較（ツールバーから全6種切替可）',
    },
};
