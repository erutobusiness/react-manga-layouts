import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const STORYBOOK_DIR = path.join(ROOT, 'storybook-static');
const OUT_DIR = path.join(ROOT, 'qa-artifacts');
const CONTRACTS_PATH = path.join(ROOT, 'visual-qa', 'contracts.json');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.txt': 'text/plain; charset=utf-8',
};

function findChromeExecutable() {
    if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
        return process.env.CHROME_PATH;
    }

    const candidates = [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ];

    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }

    const localAppData = process.env.LOCALAPPDATA || '';
    const pwDirs = [
        path.join(localAppData, 'ms-playwright'),
        path.join(process.env.HOME || '', '.cache', 'ms-playwright'),
    ];
    for (const pwDir of pwDirs) {
        if (!pwDir || !fs.existsSync(pwDir)) continue;
        const entries = fs
            .readdirSync(pwDir)
            .filter((d) => d.startsWith('chromium-'))
            .sort()
            .reverse();
        for (const entry of entries) {
            const winExe = path.join(pwDir, entry, 'chrome-win', 'chrome.exe');
            const win64Exe = path.join(pwDir, entry, 'chrome-win64', 'chrome.exe');
            const linuxExe = path.join(pwDir, entry, 'chrome-linux', 'chrome');
            for (const exe of [winExe, win64Exe, linuxExe]) {
                if (fs.existsSync(exe)) return exe;
            }
        }
    }

    return null;
}

function startStaticServer(dir) {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            const urlPath = (req.url || '/').split('?')[0];
            if (urlPath === '/favicon.ico' || urlPath === '/favicon.svg') {
                res.writeHead(204);
                res.end();
                return;
            }
            const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
            const filePath = path.resolve(dir, rel);
            if (!filePath.startsWith(dir)) {
                res.writeHead(403);
                res.end('Forbidden');
                return;
            }
            fs.readFile(filePath, (err, data) => {
                if (err) {
                    res.writeHead(404);
                    res.end('Not Found');
                    return;
                }
                const ext = path.extname(filePath).toLowerCase();
                res.writeHead(200, {
                    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
                    'Cache-Control': 'no-store',
                });
                res.end(data);
            });
        });

        server.on('error', reject);
        server.listen(0, '127.0.0.1', () => {
            const address = server.address();
            resolve({ server, port: address.port });
        });
    });
}

async function buildContactSheet(page, tiles, outputPath, title) {
    const encodedTiles = tiles
        .filter((t) => t && t.buffer)
        .map((t) => ({
            label: t.label,
            dataUrl: `data:image/png;base64,${t.buffer.toString('base64')}`,
        }));

    if (encodedTiles.length === 0) return;

    const cols = encodedTiles.length <= 2 ? encodedTiles.length : 2;
    const rows = Math.ceil(encodedTiles.length / cols);
    const tileW = 720;
    const tileH = 560;
    const pad = 24;
    const headerH = 56;
    const labelH = 34;
    const totalW = cols * tileW + (cols + 1) * pad;
    const totalH = headerH + rows * (tileH + labelH) + (rows + 1) * pad;

    await page.setViewportSize({ width: totalW, height: totalH });
    await page.setContent(`
        <!doctype html>
        <html>
        <head>
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body {
                    width: ${totalW}px;
                    height: ${totalH}px;
                    background: #0f172a;
                    color: #f8fafc;
                    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
                    padding: ${pad}px;
                }
                h1 {
                    font-size: 22px;
                    font-weight: 800;
                    height: ${headerH - pad}px;
                    margin-bottom: ${pad}px;
                    letter-spacing: 0.02em;
                }
                .grid {
                    display: grid;
                    grid-template-columns: repeat(${cols}, ${tileW}px);
                    gap: ${pad}px;
                }
                .card {
                    background: #1e293b;
                    border: 1px solid #334155;
                    border-radius: 8px;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }
                .label {
                    height: ${labelH}px;
                    padding: 0 12px;
                    display: flex;
                    align-items: center;
                    font-size: 13px;
                    font-weight: 700;
                    background: #020617;
                    border-bottom: 1px solid #334155;
                }
                .imgWrap {
                    width: ${tileW}px;
                    height: ${tileH}px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #e2e8f0;
                    padding: 10px;
                }
                img {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                }
            </style>
        </head>
        <body>
            <h1>${title}</h1>
            <div class="grid">
                ${encodedTiles
                    .map(
                        (t) => `
                    <div class="card">
                        <div class="label">${t.label}</div>
                        <div class="imgWrap"><img src="${t.dataUrl}" /></div>
                    </div>`,
                    )
                    .join('')}
            </div>
        </body>
        </html>
    `);

    await page.waitForTimeout(150);
    await page.screenshot({ path: outputPath, fullPage: true });
}

async function run() {
    if (!fs.existsSync(STORYBOOK_DIR)) {
        console.error(
            `storybook-static not found at ${STORYBOOK_DIR}. Run "npm run build-storybook" first.`,
        );
        process.exit(1);
    }

    const contracts = JSON.parse(fs.readFileSync(CONTRACTS_PATH, 'utf8'));
    const indexJson = JSON.parse(fs.readFileSync(path.join(STORYBOOK_DIR, 'index.json'), 'utf8'));
    const allStories = Object.values(indexJson.entries).filter((e) => e.type === 'story');

    fs.mkdirSync(OUT_DIR, { recursive: true });

    const { server, port } = await startStaticServer(STORYBOOK_DIR);
    const baseUrl = `http://127.0.0.1:${port}`;
    const executablePath = findChromeExecutable();

    const browser = await chromium.launch({
        headless: true,
        ...(executablePath ? { executablePath } : {}),
    });

    const report = {
        timestamp: new Date().toISOString(),
        storyCount: allStories.length,
        checks: [],
        failures: [],
    };

    const record = (name, passed, detail) => {
        report.checks.push({ name, passed, detail });
        if (!passed) {
            report.failures.push({ name, detail });
            console.error(`FAIL [${name}]: ${detail}`);
        } else {
            console.log(`PASS [${name}]: ${detail}`);
        }
    };

    const pageTiles = [];
    const detailTiles = [];
    const webtoonTiles = [];
    const ecosystemTiles = [];

    try {
        const context = await browser.newContext({
            viewport: {
                width: contracts.browser.desktopViewportWidth,
                height: contracts.browser.desktopViewportHeight,
            },
            deviceScaleFactor: 2,
        });
        const page = await context.newPage();

        // Verify llms.txt & llms-full.txt are served at root of storybook-static
        for (const llmFile of ['llms.txt', 'llms-full.txt']) {
            const res = await page.request.get(`${baseUrl}/${llmFile}`);
            record(
                `static:${llmFile}`,
                res.status() === 200 && (await res.text()).includes('react-manga-layouts'),
                `HTTP ${res.status()}`,
            );
        }

        const visitStory = async (storyId, viewport) => {
            if (viewport) {
                await page.setViewportSize(viewport);
            } else {
                await page.setViewportSize({
                    width: contracts.browser.desktopViewportWidth,
                    height: contracts.browser.desktopViewportHeight,
                });
            }
            const consoleErrors = [];
            const pageErrors = [];
            const failedRequests = [];

            const onConsole = (msg) => {
                if (msg.type() === 'error') consoleErrors.push(msg.text());
            };
            const onPageError = (err) => pageErrors.push(err.message);
            const onResponse = (res) => {
                if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
            };

            page.on('console', onConsole);
            page.on('pageerror', onPageError);
            page.on('response', onResponse);

            await page.goto(`${baseUrl}/iframe.html?id=${storyId}&viewMode=story`, {
                waitUntil: 'networkidle',
            });
            await page.waitForTimeout(250);

            page.off('console', onConsole);
            page.off('pageerror', onPageError);
            page.off('response', onResponse);

            record(
                `runtime:${storyId}`,
                consoleErrors.length === 0 &&
                    pageErrors.length === 0 &&
                    failedRequests.length === 0,
                `console=${consoleErrors.length}, pageErrors=${pageErrors.length}, failedHttp=${failedRequests.length}`,
            );
        };

        const auditSvgContainment = async (storyId) => {
            const result = await page.evaluate((pad) => {
                const svgs = Array.from(document.querySelectorAll('[data-manga-layer="border"]'));
                const violations = [];
                let totalPaths = 0;
                for (const svg of svgs) {
                    const vb = svg.getAttribute('viewBox')?.split(/\s+/).map(Number);
                    if (!vb || vb.length !== 4) continue;
                    const [vx, vy, vw, vh] = vb;
                    const paths = Array.from(svg.querySelectorAll('path'));
                    totalPaths += paths.length;
                    for (const p of paths) {
                        const bb = p.getBBox();
                        if (
                            bb.x < vx - pad ||
                            bb.y < vy - pad ||
                            bb.x + bb.width > vx + vw + pad ||
                            bb.y + bb.height > vy + vh + pad
                        ) {
                            violations.push({
                                d: p.getAttribute('d')?.slice(0, 40),
                                bb: { x: bb.x, y: bb.y, w: bb.width, h: bb.height },
                                vb,
                            });
                        }
                    }
                }
                return { svgCount: svgs.length, totalPaths, violations };
            }, contracts.browser.svgViewBoxPaddingPx);

            record(
                `svg-bbox:${storyId}`,
                result.svgCount > 0 && result.totalPaths > 0 && result.violations.length === 0,
                `svgs=${result.svgCount}, paths=${result.totalPaths}, violations=${result.violations.length}`,
            );
        };

        // 1. JapaneseActionPage — G-pen borders, half-clipped breakout, SVG dilation filter, KomaCutIn, diamond KomaInset
        await visitStory('page-spread-mangapage--japanese-action-page');
        await auditSvgContainment('page-spread-mangapage--japanese-action-page');

        const actionAudit = await page.evaluate(() => {
            const slashPanel = document
                .querySelector('[data-koma-id="slash-right"]')
                ?.getBoundingClientRect();
            const breakout = document
                .querySelector('[data-manga-layer="breakout"] [data-manga-breakout="portal"]')
                ?.getBoundingClientRect();
            const halfClip = document.querySelector('[data-manga-half-clip="true"]');
            const hasSvgDilate = Boolean(document.querySelector('feMorphology[operator="dilate"]'));
            const cutIn = document
                .querySelector('[data-manga-layer="overlay"] [data-manga-cutin="true"]')
                ?.getBoundingClientRect();
            const inset = document
                .querySelector('[data-manga-layer="overlay"] [data-manga-inset="true"]')
                ?.getBoundingClientRect();
            const protrusionTop = slashPanel && breakout ? slashPanel.top - breakout.top : -999;
            return {
                hasBreakout: Boolean(breakout && breakout.width > 40 && breakout.height > 40),
                protrusionTop,
                hasHalfClip: Boolean(halfClip),
                hasSvgDilate,
                hasCutIn: Boolean(cutIn && cutIn.width > 120 && cutIn.height > 20),
                hasInset: Boolean(inset && inset.width > 20 && inset.height > 20),
            };
        });
        record(
            'breakout-halfclip-and-svg-backing:japanese-action-page',
            actionAudit.hasBreakout &&
                actionAudit.protrusionTop >= contracts.browser.minBreakoutProtrusionPx &&
                actionAudit.hasHalfClip &&
                actionAudit.hasSvgDilate,
            `protrusionTop=${actionAudit.protrusionTop.toFixed(1)}px, halfClip=${actionAudit.hasHalfClip}, svgDilate=${actionAudit.hasSvgDilate}`,
        );
        record(
            'cutin-and-diamond-inset:japanese-action-page',
            actionAudit.hasCutIn && actionAudit.hasInset,
            `hasCutIn=${actionAudit.hasCutIn}, hasInset=${actionAudit.hasInset}`,
        );

        // Verify circular, unclipped reading-order badges inside the page bounds
        const badgeAudit = await page.evaluate(() => {
            const pageRect = document
                .querySelector('[data-manga-page="true"]')
                ?.getBoundingClientRect();
            const badges = Array.from(document.querySelectorAll('[data-reading-badge]')).map(
                (b) => {
                    const r = b.getBoundingClientRect();
                    const inPage =
                        pageRect &&
                        r.left >= pageRect.left - 1 &&
                        r.right <= pageRect.right + 1 &&
                        r.top >= pageRect.top - 1 &&
                        r.bottom <= pageRect.bottom + 1;
                    const circular = Math.abs(r.width - r.height) <= 1 && r.width >= 20;
                    return { inPage, circular };
                },
            );
            return {
                count: badges.length,
                allOk: badges.length === 5 && badges.every((b) => b.inPage && b.circular),
            };
        });
        record(
            'badges:unclipped-circular',
            badgeAudit.allOk,
            `count=${badgeAudit.count}, allOk=${badgeAudit.allOk}`,
        );

        const actionPageEl = page.locator('[data-manga-page="true"]').first();
        pageTiles.push({
            label: 'MangaPage — Japanese Action (Diagonal + Bleed + Breakout + Inset)',
            buffer: await actionPageEl.screenshot(),
        });

        // 2x close-up crops on half-clipped breakout + SVG whiteBacking and diagonal cut-in + diamond inset
        const actionBox = await actionPageEl.boundingBox();
        if (actionBox) {
            detailTiles.push({
                label: '2x Close-Up — Half-Clipped Breakout & SVG White Backing over G-Pen Border',
                buffer: await page.screenshot({
                    clip: {
                        x: Math.max(0, actionBox.x + actionBox.width * 0.3),
                        y: Math.max(0, actionBox.y + actionBox.height * 0.24),
                        width: actionBox.width * 0.68,
                        height: actionBox.height * 0.44,
                    },
                }),
            });
            detailTiles.push({
                label: '2x Close-Up — Diagonal Eye Cut-In & Diamond Inset Panel',
                buffer: await page.screenshot({
                    clip: {
                        x: Math.max(0, actionBox.x),
                        y: Math.max(0, actionBox.y + actionBox.height * 0.56),
                        width: actionBox.width,
                        height: actionBox.height * 0.34,
                    },
                }),
            });
        }

        // 2. BorderStylesCatalog — all 9 border styles (incl. pen, shattered, fade, openEdges)
        await visitStory('page-spread-mangapage--border-styles-catalog');
        await auditSvgContainment('page-spread-mangapage--border-styles-catalog');
        const fadeMaskCount = await page.evaluate(() => document.querySelectorAll('mask').length);
        record('border-styles:fade-svg-mask', fadeMaskCount >= 1, `fadeMasks=${fadeMaskCount}`);
        pageTiles.push({
            label: 'MangaPage — All 9 Border Styles (solid/pen/double/dashed/rounded/rough/shattered/fade/openEdges)',
            buffer: await page.locator('[data-manga-page="true"]').first().screenshot(),
        });

        // 2b. Commercial Manuscript Guides (B4 trim + inner frame + tombo marks)
        await visitStory('page-spread-mangapage--commercial-manuscript-guides');
        await auditSvgContainment('page-spread-mangapage--commercial-manuscript-guides');
        const guidesPresent = await page.evaluate(() =>
            Boolean(document.querySelector('[data-manga-layer="guides"]')),
        );
        record('manuscript-guides:tombo-layer', guidesPresent, `guidesPresent=${guidesPresent}`);

        // 3. RTL vs LTR reading order verification
        await visitStory('page-spread-mangapage--rtl-vs-ltr-reading-order');
        await auditSvgContainment('page-spread-mangapage--rtl-vs-ltr-reading-order');
        const dirAudit = await page.evaluate(() => {
            const pages = Array.from(document.querySelectorAll('[data-manga-page="true"]'));
            const getRowXs = (p) =>
                Array.from(p.querySelectorAll('[data-koma-panel="true"]'))
                    .slice(0, 3)
                    .map((el) => ({
                        order: Number(el.getAttribute('data-reading-order')),
                        left: el.getBoundingClientRect().left,
                    }));
            const rtl = getRowXs(pages[0]);
            const ltr = getRowXs(pages[1]);
            const rtlOk =
                rtl.map((r) => r.order).join(',') === '1,2,3' &&
                rtl[0].left > rtl[1].left &&
                rtl[1].left > rtl[2].left;
            const ltrOk =
                ltr.map((r) => r.order).join(',') === '1,2,3' &&
                ltr[0].left < ltr[1].left &&
                ltr[1].left < ltr[2].left;
            return { rtlOk, ltrOk, rtl, ltr };
        });
        record(
            'reading-order:rtl-vs-ltr',
            dirAudit.rtlOk && dirAudit.ltrOk,
            `rtlOk=${dirAudit.rtlOk}, ltrOk=${dirAudit.ltrOk}`,
        );
        pageTiles.push({
            label: 'MangaPage — Japanese RTL vs Western LTR Reading Order',
            buffer: await page.locator('#storybook-root').screenshot(),
        });

        // 4. Mobile Stack (375x812) reading order & non-overlap verification
        await visitStory('page-spread-mangapage--mobile-stack-responsive', {
            width: contracts.browser.mobileViewportWidth,
            height: contracts.browser.mobileViewportHeight,
        });
        const mobileAudit = await page.evaluate(() => {
            const panels = Array.from(document.querySelectorAll('[data-koma-panel="true"]')).map(
                (el) => {
                    const r = el.getBoundingClientRect();
                    return {
                        order: Number(el.getAttribute('data-reading-order')),
                        top: r.top,
                        bottom: r.bottom,
                        height: r.height,
                    };
                },
            );
            let strictVertical = panels.length >= 3;
            for (let i = 1; i < panels.length; i += 1) {
                if (
                    panels[i].order !== panels[i - 1].order + 1 ||
                    panels[i].top < panels[i - 1].bottom - 0.5
                ) {
                    strictVertical = false;
                }
            }
            return { strictVertical, count: panels.length };
        });
        record(
            'mobile-stack:reading-order',
            mobileAudit.strictVertical,
            `panels=${mobileAudit.count}, strictTopDownNoOverlap=${mobileAudit.strictVertical}`,
        );
        detailTiles.push({
            label: 'Mobile 375px — Stacked Reading Order (1 -> 2 -> 3)',
            buffer: await page.locator('[data-manga-page="true"]').first().screenshot(),
        });

        // 5. Unified Battle Spread (continuous spine-crossing 2P canvas)
        await visitStory('page-spread-mangaspread--unified-battle-spread');
        await auditSvgContainment('page-spread-mangaspread--unified-battle-spread');
        const unifiedAudit = await page.evaluate(() => {
            const pageRect = document
                .querySelector('[data-manga-page="true"]')
                ?.getBoundingClientRect();
            const hero = document
                .querySelector('[data-koma-id="hero-spread"]')
                ?.getBoundingClientRect();
            const spine = document
                .querySelector('[data-manga-layer="spine"]')
                ?.getBoundingClientRect();
            const centerX = pageRect ? pageRect.left + pageRect.width / 2 : 0;
            const crossesSpine = Boolean(hero && hero.left < centerX && hero.right > centerX);
            return { crossesSpine, hasSpine: Boolean(spine && spine.width > 10) };
        });
        record(
            'unified-spread:crosses-spine',
            unifiedAudit.crossesSpine && unifiedAudit.hasSpine,
            JSON.stringify(unifiedAudit),
        );
        pageTiles.push({
            label: 'MangaPage (spread-b5) — Unified Shonen Jump Battle Double-Spread',
            buffer: await page.locator('[data-manga-page="true"]').first().screenshot(),
        });

        // 5b. Climax Double Spread (2-page MangaSpread + spine shadow + spread overlay)
        await visitStory('page-spread-mangaspread--climax-double-spread');
        await auditSvgContainment('page-spread-mangaspread--climax-double-spread');
        const spreadAudit = await page.evaluate(() => {
            const p1 = document
                .querySelector('[data-spread-page-index="1"]')
                ?.getBoundingClientRect();
            const p2 = document
                .querySelector('[data-spread-page-index="2"]')
                ?.getBoundingClientRect();
            const spine = document
                .querySelector('[data-manga-layer="spine"]')
                ?.getBoundingClientRect();
            const overlay = document
                .querySelector('[data-manga-layer="spread-overlay"]')
                ?.getBoundingClientRect();
            return {
                rtlSpreadOrder: Boolean(p1 && p2 && p1.left > p2.left),
                hasSpine: Boolean(spine && spine.width > 10 && spine.height > 100),
                hasOverlay: Boolean(overlay && overlay.width > 100),
            };
        });
        record(
            'spread:rtl-and-spine',
            spreadAudit.rtlSpreadOrder && spreadAudit.hasSpine && spreadAudit.hasOverlay,
            JSON.stringify(spreadAudit),
        );
        pageTiles.push({
            label: 'MangaSpread — RTL Double-Page Spread + Spine Bleed + Overlay',
            buffer: await page.locator('[data-manga-spread="true"]').first().screenshot(),
        });

        // 6. GuidedReader interactive focus zoom
        await visitStory('reading-modes-guidedreader--interactive-guided-view');
        await page.locator('[data-guided-next="true"]').click();
        await page.waitForTimeout(420);
        await page.locator('[data-guided-next="true"]').click();
        await page.waitForTimeout(420);
        const guidedAudit = await page.evaluate(() => {
            const root = document.querySelector('[data-guided-reader="true"]');
            const stage = document.querySelector('[data-guided-stage="true"]');
            const transform = stage ? getComputedStyle(stage).transform : 'none';
            return {
                activeIndex: root?.getAttribute('data-active-index'),
                activePanel: root?.getAttribute('data-active-panel'),
                transform,
            };
        });
        record(
            'guided-reader:panel-zoom',
            guidedAudit.activeIndex === '1' &&
                guidedAudit.transform !== 'none' &&
                guidedAudit.transform !== 'matrix(1, 0, 0, 1, 0, 0)',
            JSON.stringify(guidedAudit),
        );
        detailTiles.push({
            label: 'GuidedReader — Zoomed Focus on Panel 2 (RTL Step)',
            buffer: await page.locator('[data-guided-reader="true"]').first().screenshot(),
        });

        // 7. AllPresetsCatalog (8 commercial templates incl. unified spread)
        await visitStory('templates-mangatemplate--all-presets-catalog');
        await auditSvgContainment('templates-mangatemplate--all-presets-catalog');
        webtoonTiles.push({
            label: 'MangaTemplate — All 8 Commercial Presets Catalog',
            buffer: await page.locator('#storybook-root').screenshot(),
        });

        // 8. Webtoon Episode & Pacing Rhythm monotonic verification
        await visitStory('webtoon-webtoonstrip--episode-vertical-scroll');
        // Scroll through the episode to verify Scroll-Driven reveal transitions complete cleanly
        await page.evaluate(async () => {
            const maxY = document.documentElement.scrollHeight;
            for (let y = 0; y <= maxY; y += 300) {
                window.scrollTo(0, y);
                await new Promise((r) => setTimeout(r, 40));
            }
            window.scrollTo(0, 0);
        });
        await page.waitForTimeout(150);

        const webtoonEpisodeAudit = await page.evaluate(() => {
            const transition = document
                .querySelector('[data-webtoon-transition="true"]')
                ?.getBoundingClientRect();
            const bridge = document
                .querySelector('[data-webtoon-bridge="true"]')
                ?.getBoundingClientRect();
            const progress = document
                .querySelector('[data-webtoon-progress="true"]')
                ?.getBoundingClientRect();
            const rail = document
                .querySelector('[data-webtoon-dialogue-rail="true"]')
                ?.getBoundingClientRect();
            const sticky = document
                .querySelector('[data-webtoon-sticky-scene="true"]')
                ?.getBoundingClientRect();
            const breakout = document
                .querySelector('[data-webtoon-breakout="true"]')
                ?.getBoundingClientRect();
            const rightBeat = document
                .querySelector(
                    '[data-webtoon-align="right"] .beatPanel, [data-webtoon-align="right"] [class*="beatPanel"]',
                )
                ?.getBoundingClientRect();
            const leftBeat = document
                .querySelector(
                    '[data-webtoon-align="left"] .beatPanel, [data-webtoon-align="left"] [class*="beatPanel"]',
                )
                ?.getBoundingClientRect();
            return {
                transitionHeight: transition?.height ?? 0,
                bridgeHeight: bridge?.height ?? 0,
                hasProgress: Boolean(progress && progress.width > 100),
                hasDialogueRail: Boolean(rail && rail.height > 40),
                hasStickyScene: Boolean(sticky && sticky.height > 300),
                hasBreakout: Boolean(breakout),
                sCurveOrder: Boolean(rightBeat && leftBeat && rightBeat.left > leftBeat.left + 20),
            };
        });
        record(
            'webtoon:episode-elements',
            webtoonEpisodeAudit.transitionHeight >= 100 &&
                webtoonEpisodeAudit.bridgeHeight > 10 &&
                webtoonEpisodeAudit.hasProgress &&
                webtoonEpisodeAudit.hasDialogueRail &&
                webtoonEpisodeAudit.hasStickyScene &&
                webtoonEpisodeAudit.hasBreakout &&
                webtoonEpisodeAudit.sCurveOrder,
            JSON.stringify(webtoonEpisodeAudit),
        );
        // Capture full episode with prefers-reduced-motion and eager paint so offscreen beats render crisply
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.addStyleTag({
            content: '[data-webtoon-beat="true"] { content-visibility: visible !important; }',
        });
        await page.waitForTimeout(150);
        webtoonTiles.push({
            label: 'WebtoonStrip — Episode Vertical Flow + S-Curve + Sticky + Awakening',
            buffer: await page.locator('[data-webtoon-strip="true"]').first().screenshot(),
        });
        await page.emulateMedia({ reducedMotion: 'no-preference' });

        await visitStory('webtoon-webtoonstrip--pacing-rhythm-scale');
        const pacingAudit = await page.evaluate(() => {
            const beats = Array.from(document.querySelectorAll('[data-webtoon-beat="true"]')).map(
                (el) => ({
                    spacing: el.getAttribute('data-webtoon-spacing'),
                    rect: el.getBoundingClientRect(),
                }),
            );
            const gaps = [];
            for (let i = 1; i < beats.length; i += 1) {
                gaps.push({
                    spacing: beats[i].spacing,
                    gap: Math.round(beats[i].rect.top - beats[i - 1].rect.bottom),
                });
            }
            let monotonic = gaps.length === 5;
            for (let i = 1; i < gaps.length; i += 1) {
                if (gaps[i].gap <= gaps[i - 1].gap) monotonic = false;
            }
            return { monotonic, gaps };
        });
        record(
            'webtoon:pacing-monotonic',
            pacingAudit.monotonic,
            pacingAudit.gaps.map((g) => `${g.spacing}=${g.gap}px`).join(', '),
        );

        // 9. KomaStudio interactive smoke check
        await visitStory('showcase-komastudio--interactive-builder');
        await auditSvgContainment('showcase-komastudio--interactive-builder');
        webtoonTiles.push({
            label: 'Showcase — Koma Layout Studio Interactive Builder',
            buffer: await page.screenshot(),
        });

        // 10. Integrated MangaReader (3D page-turn spread -> vertical -> guided + paper texture)
        await visitStory('reading-modes-mangareader--integrated-chapter-reader');
        await auditSvgContainment('reading-modes-mangareader--integrated-chapter-reader');
        ecosystemTiles.push({
            label: 'MangaReader — 3D Spread + Magazine Grain + Physical Book Fore-Edges',
            buffer: await page.locator('[data-manga-reader="true"]').first().screenshot(),
        });
        await page.locator('[data-reader-next="true"]').click();
        await page.waitForTimeout(420);
        const afterTurnPage = await page.evaluate(() =>
            document.querySelector('[data-manga-reader="true"]')?.getAttribute('data-reader-page'),
        );
        await page.locator('[data-reader-mode-btn="vertical"]').click();
        await page.waitForTimeout(220);
        const hasVertical = await page.evaluate(() =>
            Boolean(document.querySelector('[data-reader-vertical="true"]')),
        );
        await page.locator('[data-reader-mode-btn="guided"]').click();
        await page.waitForTimeout(220);
        const hasGuided = await page.evaluate(() =>
            Boolean(document.querySelector('[data-guided-reader="true"]')),
        );
        record(
            'manga-reader:modes-and-turn',
            afterTurnPage === '3' && hasVertical && hasGuided,
            `afterTurnPage=${afterTurnPage}, vertical=${hasVertical}, guided=${hasGuided}`,
        );

        // 11. Official react-manga-effects Integration Showcase (Combined Battle Spread & Webtoon)
        await visitStory('showcase-withmangaeffects--combined-battle-spread');
        await auditSvgContainment('showcase-withmangaeffects--combined-battle-spread');
        const effectsSpreadAudit = await page.evaluate(() => ({
            hasTexture: Boolean(document.querySelector('[data-manga-layer="texture"]')),
            hasBookEdge:
                document
                    .querySelector('[data-manga-page="true"]')
                    ?.getAttribute('data-book-edge') === 'true',
            hasCanvasSpeedLines: document.querySelectorAll('canvas').length >= 2,
            hasCutIn: Boolean(document.querySelector('[data-manga-cutin="true"]')),
        }));
        record(
            'with-manga-effects:battle-spread',
            effectsSpreadAudit.hasTexture &&
                effectsSpreadAudit.hasBookEdge &&
                effectsSpreadAudit.hasCanvasSpeedLines &&
                effectsSpreadAudit.hasCutIn,
            JSON.stringify(effectsSpreadAudit),
        );
        ecosystemTiles.push({
            label: 'react-manga-layouts × react-manga-effects — Combined Shonen Double-Spread',
            buffer: await page.locator('[data-manga-page="true"]').first().screenshot(),
        });

        await visitStory('showcase-withmangaeffects--combined-webtoon-episode');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.addStyleTag({
            content: '[data-webtoon-beat="true"] { content-visibility: visible !important; }',
        });
        await page.waitForTimeout(150);
        ecosystemTiles.push({
            label: 'react-manga-layouts × react-manga-effects — Combined Webtoon Episode',
            buffer: await page.locator('[data-webtoon-strip="true"]').first().screenshot(),
        });
        await page.emulateMedia({ reducedMotion: 'no-preference' });

        // Paper textures showcase screenshot
        await visitStory('reading-modes-mangareader--paper-textures-showcase');
        ecosystemTiles.push({
            label: 'MangaReader — Newsprint Vintage Texture & Layered Book Edges',
            buffer: await page.locator('[data-manga-reader="true"]').first().screenshot(),
        });

        // Remaining stories runtime sweep
        const checkedIds = new Set([
            'page-spread-mangapage--japanese-action-page',
            'page-spread-mangapage--border-styles-catalog',
            'page-spread-mangapage--commercial-manuscript-guides',
            'page-spread-mangapage--rtl-vs-ltr-reading-order',
            'page-spread-mangapage--mobile-stack-responsive',
            'page-spread-mangaspread--unified-battle-spread',
            'page-spread-mangaspread--climax-double-spread',
            'reading-modes-guidedreader--interactive-guided-view',
            'reading-modes-mangareader--integrated-chapter-reader',
            'reading-modes-mangareader--paper-textures-showcase',
            'templates-mangatemplate--all-presets-catalog',
            'webtoon-webtoonstrip--episode-vertical-scroll',
            'webtoon-webtoonstrip--pacing-rhythm-scale',
            'showcase-komastudio--interactive-builder',
            'showcase-withmangaeffects--combined-battle-spread',
            'showcase-withmangaeffects--combined-webtoon-episode',
        ]);
        for (const story of allStories) {
            if (!checkedIds.has(story.id)) {
                await visitStory(story.id);
            }
        }

        // Compose contact sheets
        const sheetPage = await context.newPage();
        await buildContactSheet(
            sheetPage,
            pageTiles,
            path.join(OUT_DIR, 'contact-sheet-pages.png'),
            'react-manga-layouts — Tier 3 Contact Sheet: Pages & Spreads',
        );
        await buildContactSheet(
            sheetPage,
            detailTiles,
            path.join(OUT_DIR, 'contact-sheet-details.png'),
            'react-manga-layouts — Tier 3 Contact Sheet: 2x Close-Ups, Mobile Stack & Guided View',
        );
        await buildContactSheet(
            sheetPage,
            webtoonTiles,
            path.join(OUT_DIR, 'contact-sheet-webtoon.png'),
            'react-manga-layouts — Tier 3 Contact Sheet: Presets, Webtoon & Koma Studio',
        );
        await buildContactSheet(
            sheetPage,
            ecosystemTiles,
            path.join(OUT_DIR, 'contact-sheet-ecosystem.png'),
            'react-manga-layouts — Tier 3 Contact Sheet: Integrated MangaReader, Paper Textures & react-manga-effects',
        );

        // Mobile 390x844 device-emulation checks (MangaReader responsive fallback + Webtoon zero x-overflow)
        const mobileContext = await browser.newContext({
            viewport: { width: 390, height: 844 },
            deviceScaleFactor: 2,
            isMobile: true,
            hasTouch: true,
        });
        const mobilePage = await mobileContext.newPage();

        await mobilePage.goto(
            `${baseUrl}/iframe.html?id=reading-modes-mangareader--integrated-chapter-reader&viewMode=story`,
            { waitUntil: 'networkidle' },
        );
        await mobilePage.waitForTimeout(250);
        const mobileReaderAudit = await mobilePage.evaluate(() => {
            const shell = document.querySelector('[data-manga-reader="true"]');
            const nextBtn = document.querySelector('[data-reader-next="true"]');
            const prevBtn = document.querySelector('[data-reader-prev="true"]');
            const shellRect = shell?.getBoundingClientRect();
            const nextRect = nextBtn?.getBoundingClientRect();
            const prevRect = prevBtn?.getBoundingClientRect();
            return {
                effectiveMode: shell?.getAttribute('data-reader-effective-mode'),
                innerWidth: window.innerWidth,
                overflowX: document.documentElement.scrollWidth - window.innerWidth,
                footerFits: Boolean(
                    shellRect &&
                    nextRect &&
                    prevRect &&
                    nextRect.right <= shellRect.right + 1 &&
                    prevRect.left >= shellRect.left - 1,
                ),
            };
        });
        record(
            'mobile-390:manga-reader',
            mobileReaderAudit.effectiveMode === 'single' &&
                mobileReaderAudit.overflowX <= 1 &&
                mobileReaderAudit.footerFits,
            JSON.stringify(mobileReaderAudit),
        );

        await mobilePage.goto(
            `${baseUrl}/iframe.html?id=webtoon-webtoonstrip--episode-vertical-scroll&viewMode=story`,
            { waitUntil: 'networkidle' },
        );
        await mobilePage.waitForTimeout(250);
        const mobileWebtoonAudit = await mobilePage.evaluate(() => ({
            innerWidth: window.innerWidth,
            overflowX: document.documentElement.scrollWidth - window.innerWidth,
        }));
        record(
            'mobile-390:webtoon-no-x-overflow',
            mobileWebtoonAudit.innerWidth === 390 && mobileWebtoonAudit.overflowX <= 1,
            JSON.stringify(mobileWebtoonAudit),
        );
        await mobileContext.close();

        await context.close();
    } finally {
        await browser.close();
        server.close();
    }

    fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));

    console.log(
        `\nVisual QA complete: ${report.checks.length - report.failures.length}/${report.checks.length} checks passed.`,
    );
    if (report.failures.length > 0) {
        process.exit(1);
    }
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
