// 部品のガラス。形ごとに一度だけ描いて絵にし、CSS の border-image で伸ばして使う（css/glass.css）。
// 角と縁（影・集光模様を含む）はそのまま、まんなかだけが伸びるので、幅の違うボタンでも同じ厚みのガラスに見える。
// 水色の絵は skins/ に焼いてある（css/skins.css）。別の色で使うときだけ、開いたときに startGlass() で焼き直す。
// 描くのは開いたときとテーマが変わったときだけで、そのあとは普通の画像なので、重くならない。
//
// 名前 --g-{name}。押した形は --g-{name}-on（地に近づき、影が縮んで、集まる光が強くなる）。
// 絵はいつも3倍の細かさ。CSS の切り分け（slice）は「はみ出し＋縁」×3
import { absorb, glassRenderer, shine } from "./renderer.js";
import { room, watchRoom } from "./room.js";
export const FINE = 3;
/** 主ボタンの色ガラス。白い文字が読める濃さまで厚くする */
const gem = ({ water, dark }) => dark
    ? { tint: absorb(water, 2.1), body: shine(water, 0.19) }
    : { tint: absorb(water, 2).map((v) => v + 1.3), body: shine(water, 0.05) };
/** チェックの色ガラス。小さいので、にごらせず、内側の光を強くして鮮やかに見せる（白い印とは 3:1 以上） */
const jewel = ({ water, dark }) => dark
    ? { tint: absorb(water, 1.7), body: shine(water, 0.24) }
    : { tint: absorb(water, 2.6).map((v) => v + 0.25), body: shine(water, 0.12) };
export const skins = (r) => ({
    // 四角いボタン
    tile: {
        w: 76,
        h: 56,
        margin: 24,
        radius: 16,
        bevel: 10,
        thick: 9,
        pillow: 1,
        base: 3,
        gap: 6,
        on: { gap: 0.5, thick: 6 },
    },
    // 丸い札（カテゴリー）高さ 40
    pill: {
        w: 64,
        h: 40,
        margin: 20,
        radius: 20,
        bevel: 13,
        thick: 9,
        base: 2,
        gap: 5,
        on: { gap: 0.5, thick: 6 },
    },
    // 丸いボタン 44
    drop: {
        w: 44,
        h: 44,
        margin: 20,
        radius: 22,
        bevel: 18,
        thick: 12,
        pillow: 1,
        base: 2,
        gap: 6,
        on: { gap: 0.5, thick: 8 },
    },
    // 主ボタン：水と同じ色のガラス。丸（高さ 56）と四角
    gem: {
        w: 80,
        h: 56,
        margin: 28,
        radius: 28,
        bevel: 19,
        thick: 15,
        pillow: 1,
        base: 4,
        gap: 9,
        ...gem(r),
        on: { gap: 1, thick: 11 },
    },
    gemtile: {
        w: 76,
        h: 56,
        margin: 24,
        radius: 16,
        bevel: 11,
        thick: 10,
        pillow: 1,
        base: 5,
        gap: 6,
        ...gem(r),
        on: { gap: 1, thick: 9.5 },
    },
    // 選んでいるタブの上の、しずくのようなレンズ
    bead: { w: 76, h: 56, margin: 16, radius: 28, bevel: 24, thick: 12, pillow: 1.5, base: 1, gap: 2 },
    // 幅が 76px に満たないタブの上の、丸いしずく。伸ばさずに使う（bead を縮めると、左右の継ぎ目が見える）
    pearl: { w: 56, h: 56, margin: 16, radius: 28, bevel: 24, thick: 12, pillow: 1.5, base: 1, gap: 2 },
    // タブバー（高さ 64）
    bar: { w: 120, h: 64, margin: 28, radius: 32, bevel: 9, thick: 6, base: 1, gap: 5 },
    // 板：カード・シート・ダイアログ
    plate: { w: 160, h: 150, margin: 28, radius: 26, bevel: 11, thick: 9, base: 4, gap: 8 },
    // 升
    cell: {
        w: 46,
        h: 46,
        margin: 10,
        radius: 12,
        bevel: 7,
        thick: 5.5,
        base: 1.5,
        gap: 2,
        on: { gap: 0.3, thick: 8, bevel: 10 },
    },
    // チェック（28）と丸い選択。伸ばさずに使う。-gem は入れたときの色ガラス
    check: { w: 28, h: 28, margin: 10, radius: 9, bevel: 7, thick: 6, pillow: 0.6, base: 1.5, gap: 2.5 },
    "check-gem": { w: 28, h: 28, margin: 10, radius: 9, bevel: 7, thick: 8, pillow: 1, base: 2, gap: 3, ...jewel(r) },
    radio: { w: 28, h: 28, margin: 10, radius: 14, bevel: 10, thick: 7, pillow: 0.6, base: 1.5, gap: 2.5 },
    "radio-gem": { w: 28, h: 28, margin: 10, radius: 14, bevel: 10, thick: 9, pillow: 1, base: 2, gap: 3, ...jewel(r) },
    // 横に寝かせたガラスの管（高さ 16）
    tube: { w: 60, h: 16, margin: 10, radius: 8, bevel: 8, thick: 6, base: 1, gap: 2 },
});
let made = [];
let ground = "";
let turn = 0;
/** 使い回しの板はすぐ次の絵で上書きされるので、写してから画像にする */
async function picture(src) {
    const copy = document.createElement("canvas");
    copy.width = src.width;
    copy.height = src.height;
    copy.getContext("2d").drawImage(src, 0, 0);
    const blob = await new Promise((done) => copy.toBlob(done));
    if (!blob)
        return null;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => undefined);
    return url;
}
/** 新しい絵に替わってから、前の絵を捨てる */
const drop = (urls) => setTimeout(() => urls.forEach((u) => URL.revokeObjectURL(u)), 2000);
async function bake() {
    const mine = ++turn;
    const gl = glassRenderer();
    if (!gl)
        return;
    const r = room();
    const vars = [];
    const draw = async (name, piece) => {
        const url = await picture(gl.piece(piece, r, FINE));
        if (url)
            vars.push([`--g-${name}`, url]);
    };
    for (const [name, { on, ...piece }] of Object.entries(skins(r))) {
        await draw(name, piece);
        if (on)
            await draw(`${name}-on`, { ...piece, ...on });
        if (mine !== turn)
            return void drop(vars.map(([, url]) => url));
    }
    // 全部そろってから一度に替える
    for (const [k, url] of vars)
        document.documentElement.style.setProperty(k, `url("${url}")`);
    drop(made);
    made = vars.map(([, url]) => url);
}
async function bakeGround() {
    const gl = glassRenderer();
    if (!gl)
        return;
    const r = room();
    // ぼけた景色なので、細かさは等倍で足りる
    const url = await picture(gl.ground(r, 1));
    if (!url)
        return;
    // 描いている間に昼夜や大きさが変わっていたら、次の絵に任せる
    if (r !== room())
        return void drop([url]);
    document.documentElement.style.setProperty("--g-ground", `url("${url}")`);
    if (ground)
        drop([ground]);
    ground = url;
}
/**
 * 製品の色（CSS 変数 --gl-glass・--gl-ground-1・--gl-ground-2）で、部品の絵と地の景色を焼き直す。
 * 水色のまま使うなら呼ばなくてよい。昼夜や画面の大きさが変わったら、自動で焼き直す。戻り値で止める。
 * WebGL2 が使えない端末では何もしない（水色の絵のまま表示する）。
 */
export function startGlass() {
    if (!glassRenderer())
        return () => { };
    const look = () => {
        const { screen: _, ...light } = room();
        return JSON.stringify(light);
    };
    let before = look();
    void bake();
    void bakeGround();
    return watchRoom(() => {
        void bakeGround();
        if (look() === before)
            return;
        before = look();
        void bake();
    });
}
