// tokens/tokens.json → css/tokens.css、skins/ → css/skins.css、icons/ → dist/icons.js。どれも手で直さない
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const at = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => readFileSync(at(p), "utf8");
const lines = (rows, pad) => rows.map(([k, v]) => `${pad}--${k}: ${v};\n`).join("");
/**
 * 昼・夜・「端末に合わせる」（data-theme が無いとき）の3つに書き出す。
 * :where() で優先度を 0 にして、製品の :root { --gl-…: … } がいつも勝つようにする
 */
const themes = (light, dark) =>
  `:where(:root, [data-theme="light"]) {\n${lines(light, "  ")}}\n` +
  `:where([data-theme="dark"]) {\n${lines(dark, "  ")}}\n` +
  `@media (prefers-color-scheme: dark) {\n  :where(:root:not([data-theme])) {\n${lines(dark, "    ")}  }\n}\n`;

const t = JSON.parse(read("tokens/tokens.json"));
const colors = (theme) => t.color.tokens.map((c) => [`gl-${c.name}`, c.value[theme]]);
const fixed = [
  ...[...t.spacing.tokens, ...t.radius.tokens].map((x) => [`gl-${x.name}`, x.value]),
  ...Object.entries(t.type.families).map(([k, v]) => [`gl-font-${k}`, v]),
];
const text = t.type.groups.flatMap((g) =>
  g.styles.map(
    (s) =>
      `.gl-text-${s.name} {\n  font: ${s.fontWeight} ${s.fontSize}/${s.lineHeight} var(--gl-font-${g.family});\n}\n`,
  ),
);
writeFileSync(
  at("css/tokens.css"),
  `/* tokens/tokens.json から生成（npm run build）。手で編集しない */\n${themes(colors("light"), colors("dark"))}:root {\n${lines(fixed, "  ")}}\n${text.join("")}`,
);

const skins = (theme) =>
  readdirSync(at(`skins/${theme}`))
    .sort()
    .map((f) => [`g-${f.replace(".webp", "")}`, `url("../skins/${theme}/${f}")`]);
writeFileSync(
  at("css/skins.css"),
  `/* skins/ の絵を部品に渡す（npm run build）。手で編集しない */\n${themes(skins("light"), skins("dark"))}`,
);

// home → homeIcon、eye-off → eyeOffIcon。使った分だけがアプリに入るよう、1つずつ書き出す
const icons = JSON.parse(read("icons/icons.json")).map((m) => ({
  ...m,
  key: `${m.id.replace(/-(.)/g, (_, c) => c.toUpperCase())}Icon`,
}));
writeFileSync(
  at("dist/icons.js"),
  icons
    .map(({ id, name, key }) => {
      const art = {
        id,
        name,
        large: read(`icons/${id}.svg`).trim(),
        small: read(`icons/small/${id}.svg`).trim(),
      };
      return `export const ${key} = ${JSON.stringify(art)};\n`;
    })
    .join(""),
);
writeFileSync(
  at("dist/icons.d.ts"),
  `import type { IconArt } from "./icon.js";\n` +
    icons.map((m) => `/** ${m.name}：${m.use} */\nexport declare const ${m.key}: IconArt;\n`).join(""),
);
console.log(`アイコン ${icons.length} 個、絵 ${skins("light").length * 2} 枚`);
