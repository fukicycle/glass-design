// ガラスの器。上限が器の大きさ、残り（または達成度）が水。
//
// - 水の高さ：0〜1。1 が「いっぱい」の目盛り（器の縁より少し下）
// - 最初に水が満ち、割合が変わると、その分だけ増減してゆれる
// - 触ると、その向きに水がゆれる（指を離せば数秒で静まる）
// - 描き方：重い光の計算は、空の器と、水で満たした器の2枚の絵を最初に描くときだけ。
//   動かすのは「満たした器の絵を、どの高さと傾きで切って見せるか」だけで、CSS の transform に任せる。
//   （毎コマ光を計算し直すと、iPhone でカクつく）
// - 光の計算ができない端末では、CSS だけの器になる（.gl-vessel-plain）
import { absorb, glassRenderer } from "./renderer.js";
import { room, watchRoom } from "./room.js";
import { FRAME, settle, stillWater } from "./water.js";
/** ガラスの厚みと、いっぱいの目盛りの上のすき間。css/glass.css の --wall と同じ値 */
const WALL = 16;
const BRIM = 28;
const MARGIN = 40;
/** .gl-vessel を付けた要素を、水の入る器にする。大きさは CSS で決める（高さ 336 が基準） */
export function vessel(el, fill = null) {
    const art = document.createElement("div");
    art.className = "gl-vessel-art";
    art.setAttribute("aria-hidden", "true");
    el.prepend(art);
    if (!glassRenderer()) {
        art.innerHTML = '<span class="gl-vessel-plain"></span>';
        const pour = (n) => art.style.setProperty("--fill", String(Math.max(0, Math.min(1, n))));
        if (fill !== null)
            pour(fill);
        return { pour, stop: () => art.remove() };
    }
    art.innerHTML =
        '<canvas class="gl-vessel-glass"></canvas><div class="gl-water"><div class="gl-sea"><div class="gl-still"><canvas></canvas></div></div><div class="gl-surface"></div></div>';
    const [empty, full] = art.querySelectorAll("canvas");
    const [sea, inner, surface] = [".gl-sea", ".gl-still", ".gl-surface"].map((s) => art.querySelector(s));
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let share = null;
    let size = "";
    let playing = [];
    let frames = [stillWater(0)];
    let started = 0;
    const height = () => (share ?? 0) * (el.offsetHeight - WALL * 2 - BRIM);
    /** いまの水の様子（動いている途中なら、その途中） */
    const now = () => {
        const i = Math.floor((performance.now() - started) / 1000 / FRAME);
        return frames[Math.max(0, Math.min(frames.length - 1, i))];
    };
    // 水面より下だけが見える窓を動かし、中の絵は同じだけ逆に動かして、器に止まって見せる
    const play = (from) => {
        const inside = el.offsetHeight - WALL * 2;
        const half = (el.offsetWidth - WALL * 2) / 2;
        frames = calm.matches ? [stillWater(height())] : settle(from, height());
        started = performance.now();
        const at = (w) => {
            // 空のときは、水面を底より下へ
            const y = (inside - w.level + (w.level < 0.5 ? 14 : 0)).toFixed(2);
            const turn = ((-Math.atan(w.tilt / half) * 180) / Math.PI).toFixed(3);
            return {
                move: `translateY(${y}px) rotate(${turn}deg)`,
                back: `rotate(${-turn}deg) translateY(${-y}px)`,
            };
        };
        const steps = frames.map(at);
        const last = steps[steps.length - 1];
        playing.forEach((a) => a.cancel());
        playing = [];
        for (const [part, key] of [
            [sea, "move"],
            [surface, "move"],
            [inner, "back"],
        ]) {
            part.style.transform = last[key];
            if (steps.length < 2)
                continue;
            playing.push(part.animate(steps.map((s) => ({ transform: s[key] })), { duration: (steps.length - 1) * FRAME * 1000 }));
        }
        // 3つが同じコマで動くように、始まりをそろえる
        const t = document.timeline.currentTime;
        if (t !== null)
            playing.forEach((a) => (a.startTime = t));
    };
    const push = (force) => {
        const w = now();
        play({ ...w, swing: w.swing + force });
    };
    /** 器の絵を描く。大きさか昼夜が変わったときだけ */
    const bake = () => {
        const gl = glassRenderer();
        const W = el.offsetWidth;
        const H = el.offsetHeight;
        if (!gl || W === 0)
            return;
        const r = room();
        const next = `${W}x${H}:${JSON.stringify(r)}`;
        if (next === size)
            return;
        size = next;
        const at = el.getBoundingClientRect();
        const scrolled = el.closest(".gl-scroll")?.scrollTop ?? 0;
        const scale = Math.min(devicePixelRatio || 1, 3);
        const draw = (c, wet) => {
            const piece = {
                w: W,
                h: H,
                margin: MARGIN,
                radius: 40,
                bevel: 17,
                thick: 17,
                pillow: 2,
                base: 7,
                gap: 12,
                // 奥の景色は、いちばん上までスクロールしたときの場所で描く
                at: [at.left + W / 2, at.top + scrolled + H / 2],
                vessel: {
                    inset: WALL,
                    depth: 26,
                    level: wet ? H / 2 - WALL - height() : H / 2 - WALL + 14,
                    full: wet,
                    sigma: absorb(r.water, r.dark ? 0.88 : 0.75),
                },
            };
            const src = gl.piece(piece, r, scale);
            c.width = src.width;
            c.height = src.height;
            c.getContext("2d").drawImage(src, 0, 0);
        };
        draw(empty, false);
        {
            draw(full, true);
            // 水の窓は器より広いので、その左端から器の左端までずらす
            const c = full.style;
            c.width = `${W + MARGIN * 2}px`;
            c.height = `${H + MARGIN * 2}px`;
            c.left = `${-WALL - MARGIN - sea.offsetLeft}px`;
            c.top = `${-WALL - MARGIN}px`;
        }
    };
    const refresh = () => {
        if (share === null)
            return;
        const before = size;
        bake();
        if (size !== before)
            play(before ? stillWater(height()) : { ...stillWater(0), swing: 34 });
    };
    const pour = (next) => {
        const before = height();
        const first = share === null;
        share = Math.max(0, Math.min(1, next));
        if (first)
            refresh();
        else if (size)
            push(Math.max(-70, Math.min(70, (height() - before) * 3)));
    };
    const resize = new ResizeObserver(refresh);
    resize.observe(el);
    const unwatch = watchRoom(refresh);
    let x = null;
    let last = 0;
    const down = (e) => {
        x = e.clientX;
        last = performance.now();
        if (calm.matches || !size)
            return;
        const at = el.getBoundingClientRect();
        push(e.clientX < at.left + at.width / 2 ? 28 : -28);
    };
    const move = (e) => {
        // 指の動きは細かく届くので、まとめてから伝える
        if (x === null || calm.matches || !size || performance.now() - last < 50)
            return;
        push((e.clientX - x) * 1.2);
        x = e.clientX;
        last = performance.now();
    };
    const up = () => (x = null);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    if (fill !== null)
        pour(fill);
    return {
        pour,
        stop: () => {
            playing.forEach((a) => a.cancel());
            resize.disconnect();
            unwatch();
            el.removeEventListener("pointerdown", down);
            el.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", up);
            art.remove();
        },
    };
}
