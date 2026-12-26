# fukicycle ガラス

**光の計算で作った、本物のガラスの部品。**
どのアプリやサイトでも使えるデザインシステムです。ガラスの厚み・屈折・影・集まる光を計算して絵にし、ボタンや板に敷きます。ガラスの部品、水の入る器、アイコン69個、使い方のルールが入っています。

凹凸と線のアイコンの [`@fukicycle/design`](https://github.com/fukicycle/design) とは役割の違う、別のデザインシステムです。名前（`gl-`・`--gl-`）が重ならないので、同じアプリに入れても混ざりません。

## 入れる

```bash
npm install github:fukicycle/glass-design#v0.2.0
```

```ts
// main.tsx など
import "@fukicycle/glass-design/css/tokens.css";
import "@fukicycle/glass-design/css/skins.css";
import "@fukicycle/glass-design/css/glass.css";
import "@fukicycle/glass-design/css/fonts.css"; // 書体を自分で用意するときは要らない
```

CSS から `skins/` の絵を読むので、Vite などのまとめる道具と一緒に使います。

## 使う

いちばん外側に `gl-scene`（窓の光のある地）、部品に `gl-glass` を付けます。ガラスは無地の上に置くとガラスに見えません。

```html
<body class="gl-scene">
  <section class="gl-glass gl-plate">
    <h2 class="gl-title">バックアップ</h2>
    <p class="gl-note">3分前に更新</p>
  </section>
  <button class="gl-glass gl-press gl-button">共有</button>
  <button class="gl-glass gl-press gl-main">保存する</button>
</body>
```

昼夜は `<html data-theme="light|dark">`。付けなければ端末の設定に合わせます。部品の一覧は [DESIGN.md](./DESIGN.md)。

### アイコン

使った分だけがアプリに入ります。

```tsx
import { bellIcon, homeIcon } from "@fukicycle/glass-design/icons";
import { Icon } from "@fukicycle/glass-design/react";

<Icon of={bellIcon} />            // 無色（ふだん）
<Icon of={homeIcon} tint />       // 水色（選んでいる・効いている）
<Icon of={homeIcon} size={48} />
```

React を使わないときは `icon()` が HTML を返します。

```ts
import { icon } from "@fukicycle/glass-design";
button.innerHTML = icon(bellIcon, { tint: true });
```

### 水の入る器

```tsx
import { Vessel } from "@fukicycle/glass-design/react";

<Vessel fill={0.62} label="空いている容量">
  <p className="gl-title">空いている容量</p>
  <p className="gl-number">62 GB</p>
</Vessel>;
```

React を使わないときは、`class="gl-vessel"` の要素を `vessel(要素, 0.62)` に渡します。戻り値の `pour(0.4)` で水が増減してゆれ、`stop()` で片づけます。

### 製品の色に替える

`--gl-*` を上書きして、`startGlass()` を一度呼びます。ガラスの絵が、その色で焼き直されます（水色のままなら要りません）。

```css
:root {
  --gl-glass: #7fd1ae; /* 水と色ガラスのもとの色。#rrggbb で書く */
  --gl-ground-1: #f8fcfa;
  --gl-ground-2: #d2ecdf;
}
/* 夜の地。同じ値を @media (prefers-color-scheme: dark) { :root:not([data-theme]) { … } } にも書く */
:root[data-theme="dark"] {
  --gl-ground-1: #0f1613;
  --gl-ground-2: #0f2c20;
}
```

地の色は、昼と夜の両方を渡してください。昼だけだと、夜も明るい地のままになり、白い文字が読めません。

```ts
import { startGlass } from "@fukicycle/glass-design";
startGlass();
```

`--gl-water`・`--gl-accent`・`--gl-icon-*` なども同じ色相にそろえます。

### Claude Code に守らせる

製品の `CLAUDE.md` に1行足します。

```md
@node_modules/@fukicycle/glass-design/DESIGN.md
```

## 対応ブラウザ

`oklab` の `color-mix()` を使います（Safari 16.2、Chrome 111、Firefox 113 以降）。光の計算（器と `startGlass()`）には WebGL2 が要ります。使えない端末では、部品は用意してある水色の絵、器は CSS だけの見た目になります。

## 中身

| 場所 | 内容 |
|---|---|
| `tokens/tokens.json` | 色・余白・角丸・文字の正本 |
| `css/glass.css` | 部品の見た目 |
| `css/tokens.css`・`css/skins.css`・`dist/` | 生成したもの。手で直さない |
| `skins/` | 水色で焼いたガラスの絵（昼・夜） |
| `icons/`・`icons/small/` | アイコンの SVG。`small` は 32px より小さい表示用 |
| `src/` | 光の計算、器、React の部品 |
| `scripts/icons/` | アイコンの形（`shapes.py`）と、光の計算（`render.py`） |

## 直すとき

| 直すもの | 作り直し方 |
|---|---|
| 色・余白・文字（`tokens/tokens.json`）、`src/` | `npm run build` |
| アイコン（`scripts/icons/shapes.py`） | `npm run bake:icons` → `npm run build`（要 Python：numpy・scipy・shapely・pillow） |
| ガラスの絵（`src/skins.ts`・`glass` の色） | `npm run build` → `npm run bake:skins` → `npm run build`（要 playwright） |

見本は `npx vite` で開き、`/preview/` を見ます。`dist/` もコミットします（GitHub から入れたときに、そのまま使えるように）。

CHANGELOG に書き、`package.json` の `version` とそろえてタグを打ちます（`v0.x.y`）。

## ライセンス

[MIT License](./LICENSE)

「fukicycle」の名前とロゴは、このライセンスに含まれません。
