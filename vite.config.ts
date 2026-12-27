/// <reference types="vitest" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';

const here = fileURLToPath(new URL('.', import.meta.url));

/**
 * Wraps the emitted library stylesheet inside `@layer manga-layouts { ... }` so
 * Tailwind CSS v4 utilities (`@layer utilities`) always win without specificity fights,
 * while standalone apps without CSS layers still apply all styles identically.
 */
const wrapLibraryCssInLayer = (): Plugin => ({
    name: 'wrap-library-css-in-layer',
    apply: 'build',
    enforce: 'post',
    closeBundle() {
        const cssPath = resolve(here, 'dist/style.css');
        if (!existsSync(cssPath)) return;
        const raw = readFileSync(cssPath, 'utf8')
            .replace(/\/\*\$vite\$:\d+\*\//g, '')
            .trim();
        if (raw && !raw.startsWith('@layer manga-layouts')) {
            writeFileSync(cssPath, `@layer manga-layouts {\n${raw}\n}\n`, 'utf8');
        }
    },
});

export default defineConfig({
    plugins: [
        react(),
        dts({
            include: ['src'],
            exclude: ['**/*.stories.tsx', '**/*.test.ts', '**/*.test.tsx', 'src/test', 'src/stories'],
        }),
        wrapLibraryCssInLayer(),
    ],
    build: {
        // Keep public/ (GitHub Pages llms.txt & shadcn registry JSONs) out of the npm dist/ tarball
        copyPublicDir: false,
        lib: {
            entry: {
                index: resolve(here, 'src/index.ts'),
                core: resolve(here, 'src/core/index.ts'),
            },
            formats: ['es', 'cjs'],
            fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
            cssFileName: 'style',
        },
        rollupOptions: {
            external: ['react', 'react-dom', 'react/jsx-runtime'],
            output: {
                banner: (chunk) => (chunk.name === 'core' ? '' : '"use client";'),
                globals: {
                    react: 'React',
                    'react-dom': 'ReactDOM',
                },
            },
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/test/setup.ts',
    },
});
