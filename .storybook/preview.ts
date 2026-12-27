import type { Preview } from '@storybook/react';

const preview: Preview = {
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/,
            },
        },
        options: {
            storySort: {
                order: [
                    'Showcase',
                    ['Introduction', 'WithMangaEffects', 'KomaStudio'],
                    'Page & Spread',
                    'Reading Modes',
                    'Templates',
                    'Webtoon',
                ],
            },
        },
    },
};

export default preview;
