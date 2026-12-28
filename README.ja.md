# react-manga-layouts

> 日本の商業漫画と縦読み Webtoon の「コマ割り・読み順・見開き組版・紙の質感」に特化した、ゼロランタイム依存の React レイアウトエンジンです。

[![npm](https://img.shields.io/npm/v/react-manga-layouts)](https://www.npmjs.com/package/react-manga-layouts)
[![license](https://img.shields.io/badge/license-MIT-blue)](https://github.com/erutobusiness/react-manga-layouts/blob/main/LICENSE)
[![size](https://img.shields.io/bundlephobia/minzip/react-manga-layouts)](https://bundlephobia.com/package/react-manga-layouts)
[![CI](https://github.com/erutobusiness/react-manga-layouts/actions/workflows/ci.yml/badge.svg)](https://github.com/erutobusiness/react-manga-layouts/actions/workflows/ci.yml)
[![Storybook](https://img.shields.io/badge/Storybook-Live%20Demo-ff4785?logo=storybook&logoColor=white)](https://erutobusiness.github.io/react-manga-layouts/)

**ライブデモ（Storybook）:** https://erutobusiness.github.io/react-manga-layouts/ | [English README](https://github.com/erutobusiness/react-manga-layouts/blob/main/README.md) | [llms.txt](https://erutobusiness.github.io/react-manga-layouts/llms.txt)

![react-manga-layouts Interactive Showcase](https://raw.githubusercontent.com/erutobusiness/react-manga-layouts/main/demo.png)

## `react-manga-effects` との役割分担

- **`react-manga-layouts`**（本パッケージ）: コマ割り幾何計算、等幅の斜めガター、右→左の読み順とスマホ縦積み、裁ち落とし、統合見開き、半クリップ・ブレイクアウト、重ねコマ、カットイン、紙の質感、統合リーダー、縦読み Webtoon。
- **[`react-manga-effects`](https://github.com/erutobusiness/react-manga-effects)**: 吹き出し、集中線・スピード線、ベタフラッシュ、漫符、オノマトペ、スクリーントーン、シーン遷移などの装飾・演出エフェクト。

両パッケージはランタイム依存ゼロで完全に独立しており、通常の JSX 合成・`data-manga-layer` 属性・`--manga-*` CSS カスタムプロパティを通じてそのまま組み合わせて使えます。

## 主な特徴

- **ゼロランタイム依存**: peer dependency は React 17 / 18 / 19 のみ。React を使わない純粋 TypeScript 幾何エンジン（`react-manga-layouts/core`）もサブパスで同梱。
- **商業漫画の文法をそのまま実装**: 右→左（`rtl`）の視覚配置と DOM 順（1コマ目→2コマ目…）の一致、段間を広くコマ間を狭くする非対称ガター、再帰的 BSP 変則分割、法線オフセットによる等幅斜めガター、斜めコマの内接安全領域（`safeContent` / `--koma-safe-*`）、B4 商業原稿比率やトンボ表示（`showManuscriptGuides`）。
- **9種のインク枠線と任意辺開放**: `solid`、`pen`（Gペン定規の角オーバーシュート）、`double`、`dashed`、`rounded`、`rough`、`shattered`（衝撃ひび割れ）、`fade`（SVG フェザー回想枠）、`none` に加え、`openEdges` による任意辺の枠線省略に対応。
- **5層スタック・半クリップはみ出し・カットイン・6形状インサート**: `<KomaBreakout escapeEdges={['top']} whiteBacking>` により「頭と武器は上枠線を突き破って滑らかな SVG 白フチで枠線を消し、腰下は下枠線でぴったり切られる」商業漫画そのままの表現が可能。`<KomaCutIn>`（斜め目元・斬撃帯）と 6 形状の `<KomaInset>`（重ねコマ）を同梱。
- **見開き・紙質・統合リーダー**: 統合見開きキャンバス（`format="spread-b5"`）と 2 ページ見開き `<MangaSpread>`、6種の紙質（`paperTexture`）と小口厚み（`bookEdge`）、さらに見開き3Dめくり・単ページ・縦読み・コマ送り（Guided View）を切り替えられる統合リーダー `<MangaReader>` を提供。
- **ヒット Webtoon 水準の縦読み表現**: `<WebtoonStrip>`・`<WebtoonBeat>`（S字左右振り・幅プリセット・重なり配置・角度同期斜めカット・余白リズム `none`〜`cliffhanger`・色グラデーション遷移・枠外はみ出し）・`<WebtoonDialogueRail>`・`<WebtoonBridge>`・`<WebtoonStickyScene>`（`position: sticky` ＋ Baseline 2026 CSS Scroll-Driven Animations）。
- **Tailwind CSS v4・React 19・Next.js App Router・shadcn レジストリ対応**: `dist/style.css` を `@layer manga-layouts` でラップ、React 19 `ref` パススルー、決定論的 SSR テスト済み、npm 配布に加えて `npx shadcn add` でソース直接導入も可能。

## インストール

### npm から導入

```bash
npm install react-manga-layouts
```

アプリのエントリーポイントでスタイルシートを1回読み込みます。

```tsx
import 'react-manga-layouts/style.css';
```

### `shadcn` レジストリからソースを直接コピー

```bash
npx shadcn add https://erutobusiness.github.io/react-manga-layouts/r/manga-page.json
npx shadcn add https://erutobusiness.github.io/react-manga-layouts/r/manga-reader.json
npx shadcn add https://erutobusiness.github.io/react-manga-layouts/r/webtoon.json
```

全7アイテムの一覧は [`/r/registry.json`](https://erutobusiness.github.io/react-manga-layouts/r/registry.json) から参照できます。

### AI コーディングエージェント向け（`llms.txt`）

- 概要インデックス: `https://erutobusiness.github.io/react-manga-layouts/llms.txt`
- 完全 API リファレンス: `https://erutobusiness.github.io/react-manga-layouts/llms-full.txt`

## クイックスタート

```tsx
import 'react-manga-layouts/style.css';
import {
    MangaPage,
    KomaTier,
    KomaFrame,
    KomaBreakout,
    KomaCutIn,
} from 'react-manga-layouts';

export function ActionPage() {
    return (
        <MangaPage
            format="b5"
            readingDirection="rtl"
            paperTexture="magazine"
            responsive="auto"
        >
            <KomaTier ratio={1.1} slant={-4}>
                <KomaFrame id="p1" bleed={['top', 'start', 'end']} borderStyle="pen">
                    <img src="/sky.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </KomaFrame>
            </KomaTier>
            <KomaTier ratio={1.25} columns={[1.2, 1]} dividerAngles={[10]}>
                <KomaFrame id="p2" borderStyle="pen">
                    {/* 上枠線だけ突き破り、下枠線で綺麗に切られる半クリップ・ブレイクアウト */}
                    <KomaBreakout anchor="top" escapeEdges={['top']} offset={{ y: -42 }} whiteBacking>
                        <img src="/hero.png" alt="飛び出す主人公" />
                    </KomaBreakout>
                </KomaFrame>
                <KomaFrame id="p3" borderStyle="shattered">
                    <div>衝撃カット</div>
                </KomaFrame>
            </KomaTier>
            <KomaCutIn y={68} height={11} angle={-6}>
                <div>目元カットイン</div>
            </KomaCutIn>
        </MangaPage>
    );
}
```

## 開発・検証コマンド

```bash
npm ci
npm run storybook        # Koma Layout Studio & 連携デモ
npm run format:check     # Prettier フォーマット検査
npm run lint             # ESLint 10 (--max-warnings 0)
npm test                 # Vitest（幾何契約・コンポーネント・決定論的SSR）
npm run build            # TypeScript + Vite ビルド（ESM, CJS, d.ts, ./core, @layer style.css）
npm run generate:registry # shadcn レジストリ JSON 生成
npm run verify:pkg       # 配布物と全 shadcn レジストリアイテムの独立 strict tsc 検証
npm run typecheck:next   # TypeScript 7 互換チェック
npm run build-storybook  # 静的 Storybook ビルド（llms.txt & /r/* 同梱）
npm run qa:visual        # 実ブラウザ Chromium 監査＋2倍拡大コンタクトシート生成
```

## ライセンス

MIT © [erutobusiness](https://github.com/erutobusiness)
