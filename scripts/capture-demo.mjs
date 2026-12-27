/**
 * Captures the high-resolution `demo.png` showcase banner at the repository root
 * from the built Storybook bundle (combined battle spread + integrated MangaReader + Webtoon).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const STORYBOOK_DIR = path.join(ROOT, 'storybook-static');
const DEMO_OUT = path.join(ROOT, 'demo.png');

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
};

function findChrome() {
    const candidates = [
        process.env.CHROME_PATH,
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
    ].filter(Boolean);
    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }
    return null;
}

function startServer(dir) {
    return new Promise((resolve, reject) => {
        const server = http.createServer((req, res) => {
            const urlPath = (req.url || '/').split('?')[0];
            const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
            const filePath = path.resolve(dir, rel);
            if (!filePath.startsWith(dir)) {
                res.writeHead(403);
                res.end();
                return;
            }
            fs.readFile(filePath, (err, data) => {
                if (err) {
                    res.writeHead(404);
                    res.end();
                    return;
                }
                res.writeHead(200, {
                    'Content-Type':
                        MIME_TYPES[path.extname(filePath)] || 'application/octet-stream',
                });
                res.end(data);
            });
        });
        server.on('error', reject);
        server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
    });
}

async function main() {
    if (!fs.existsSync(STORYBOOK_DIR)) {
        throw new Error('storybook-static not found. Run npm run build-storybook first.');
    }
    const { server, port } = await startServer(STORYBOOK_DIR);
    const baseUrl = `http://127.0.0.1:${port}`;
    const executablePath = findChrome();
    const browser = await chromium.launch({
        headless: true,
        ...(executablePath ? { executablePath } : {}),
    });

    try {
        const context = await browser.newContext({
            viewport: { width: 1280, height: 1150 },
            deviceScaleFactor: 2,
        });
        const page = await context.newPage();

        // 1. Capture combined battle spread (react-manga-layouts x react-manga-effects)
        // Include extra horizontal/vertical padding so the physical book fore-edges (.bookEdge) are visible.
        await page.goto(
            `${baseUrl}/iframe.html?id=showcase-withmangaeffects--combined-battle-spread&viewMode=story`,
            { waitUntil: 'networkidle' },
        );
        await page.addStyleTag({
            content: 'html, body, #storybook-root { background: transparent !important; }',
        });
        await page.waitForTimeout(300);
        const spreadBox = await page.locator('[data-manga-page="true"]').first().boundingBox();
        if (!spreadBox) throw new Error('Could not locate combined battle spread');
        const padX = 12;
        const padY = 6;
        const spreadBuf = await page.screenshot({
            omitBackground: true,
            clip: {
                x: Math.max(0, spreadBox.x - padX),
                y: Math.max(0, spreadBox.y - padY),
                width: spreadBox.width + padX * 2,
                height: spreadBox.height + padY * 2,
            },
        });

        // 2. Capture single action page with half-clipped breakout + cut-in + diamond inset
        await page.goto(
            `${baseUrl}/iframe.html?id=page-spread-mangapage--japanese-action-page&viewMode=story`,
            { waitUntil: 'networkidle' },
        );
        await page.addStyleTag({
            content: 'html, body, #storybook-root { background: transparent !important; }',
        });
        await page.waitForTimeout(250);
        const pageBox = await page.locator('[data-manga-page="true"]').first().boundingBox();
        if (!pageBox) throw new Error('Could not locate Japanese action page');
        const pageBuf = await page.screenshot({
            omitBackground: true,
            clip: {
                x: Math.max(0, pageBox.x - 4),
                y: Math.max(0, pageBox.y - 4),
                width: pageBox.width + 8,
                height: pageBox.height + 8,
            },
        });

        // 3. Compose crisp showcase hero banner (1440 x 790)
        const spreadUrl = `data:image/png;base64,${spreadBuf.toString('base64')}`;
        const pageUrl = `data:image/png;base64,${pageBuf.toString('base64')}`;

        await page.setViewportSize({ width: 1440, height: 790 });
        await page.setContent(`
            <!doctype html>
            <html>
            <head>
                <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    html, body {
                        width: 1440px;
                        height: 790px;
                        overflow: hidden;
                    }
                    body {
                        background: radial-gradient(circle at 20% 20%, #1e293b 0%, #090c14 75%);
                        color: #f8fafc;
                        font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans JP", sans-serif;
                        padding: 26px 34px 28px;
                        display: flex;
                        flex-direction: column;
                        gap: 18px;
                    }
                    header {
                        flex: 0 0 auto;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                    }
                    .title {
                        font-size: 28px;
                        font-weight: 900;
                        letter-spacing: -0.02em;
                    }
                    .tag {
                        font-size: 13px;
                        font-weight: 700;
                        color: #cbd5e1;
                        background: rgba(255,255,255,0.08);
                        border: 1px solid rgba(255,255,255,0.16);
                        padding: 5px 14px;
                        border-radius: 999px;
                    }
                    .showcase {
                        flex: 1 1 0;
                        min-height: 0;
                        display: grid;
                        grid-template-columns: 2fr 1fr;
                        gap: 24px;
                        align-items: stretch;
                    }
                    .frame {
                        min-height: 0;
                        min-width: 0;
                        overflow: hidden;
                        display: flex;
                        flex-direction: column;
                        gap: 10px;
                    }
                    .cap {
                        flex: 0 0 auto;
                        font-size: 12px;
                        font-weight: 700;
                        color: #94a3b8;
                        letter-spacing: 0.04em;
                        text-transform: uppercase;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .imgBox {
                        flex: 1 1 0;
                        min-height: 0;
                        min-width: 0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding-bottom: 10px;
                    }
                    img {
                        display: block;
                        max-width: 100%;
                        max-height: 100%;
                        width: auto;
                        height: auto;
                        object-fit: contain;
                        filter: drop-shadow(0 16px 30px rgba(0, 0, 0, 0.52));
                    }
                </style>
            </head>
            <body>
                <header>
                    <div class="title">react-manga-layouts</div>
                    <div class="tag">Zero-Dependency React · Unified Spreads · Half-Clipped Breakouts · Paper Textures · Webtoon</div>
                </header>
                <div class="showcase">
                    <div class="frame">
                        <div class="cap">Unified 2-Page Spread · Magazine Paper · Book Fore-Edges × react-manga-effects</div>
                        <div class="imgBox"><img src="${spreadUrl}" /></div>
                    </div>
                    <div class="frame">
                        <div class="cap">G-Pen Borders · Half-Clipped Breakout · Cut-In · Inset</div>
                        <div class="imgBox"><img src="${pageUrl}" /></div>
                    </div>
                </div>
            </body>
            </html>
        `);
        await page.waitForTimeout(150);
        await page.screenshot({ path: DEMO_OUT });
        console.log(`Generated demo banner -> ${DEMO_OUT}`);
        await context.close();
    } finally {
        await browser.close();
        server.close();
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
