// 水色の部品の絵と地の景色を skins/ に焼き直す。光の計算（src/renderer.ts・shaders.ts・skins.ts）や色を変えたときだけ。
// 先に npm run build。要 playwright（npm i --no-save playwright）。このあと、もう一度 npm run build
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("../", import.meta.url);
const server = createServer((q, s) => {
  const path = q.url.slice(1);
  if (!path)
    return s.setHeader("content-type", "text/html").end('<link rel="stylesheet" href="/css/tokens.css">');
  try {
    const body = readFileSync(new URL(path, root));
    s.setHeader("content-type", path.endsWith(".css") ? "text/css" : "text/javascript").end(body);
  } catch {
    s.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, ok));
const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
await Promise.all(
  ["light", "dark"].map(async (theme) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: theme });
    await page.goto(`http://localhost:${server.address().port}/`);
    const made = await page.evaluate(async () => {
      const [{ glassRenderer }, { room }, { skins, FINE }] = await Promise.all(
        ["renderer", "room", "skins"].map((m) => import(`/dist/${m}.js`)),
      );
      const gl = glassRenderer();
      const r = room();
      const webp = (src) => {
        const c = document.createElement("canvas");
        c.width = src.width;
        c.height = src.height;
        c.getContext("2d").drawImage(src, 0, 0);
        return c.toDataURL("image/webp", 0.9).split(",")[1];
      };
      const out = { ground: webp(gl.ground(r, 1)) };
      for (const [name, { on, ...piece }] of Object.entries(skins(r))) {
        out[name] = webp(gl.piece(piece, r, FINE));
        if (on) out[`${name}-on`] = webp(gl.piece({ ...piece, ...on }, r, FINE));
      }
      return out;
    });
    mkdirSync(new URL(`skins/${theme}`, root), { recursive: true });
    for (const [name, data] of Object.entries(made))
      writeFileSync(new URL(`skins/${theme}/${name}.webp`, root), Buffer.from(data, "base64"));
    console.log(theme, Object.keys(made).length);
  }),
);
await browser.close();
server.close();
