// 部屋の明るさ（昼・夜と、地の2色、もとの色、画面の大きさ）。色は CSS 変数から読む（#rrggbb で書く）。テーマや画面の大きさが変わったら知らせる。
import type { Rgb, Room } from "./renderer.js";

/** 読めなかったときに使う、水色の値（昼・夜） */
const FALLBACK = {
  "--gl-glass": ["#6bcbe6", "#6bcbe6"],
  "--gl-ground-1": ["#f8fbfc", "#0f1417"],
  "--gl-ground-2": ["#cfe9f1", "#0e2831"],
};
const color = (css: CSSStyleDeclaration, name: keyof typeof FALLBACK, dark: boolean): Rgb => {
  const value = css.getPropertyValue(name).trim();
  const ok = /^#[0-9a-f]{6}$/i.test(value);
  if (value && !ok) console.warn(`${name} は #rrggbb で書いてください（いまの値：${value}）`);
  const n = parseInt((ok ? value : FALLBACK[name][dark ? 1 : 0]).slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const linear = (c: Rgb): Rgb => [c[0] ** 2.2, c[1] ** 2.2, c[2] ** 2.2];
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
};
const read = (): Room => {
  const css = getComputedStyle(document.documentElement);
  const dark = isDark();
  return {
    g1: color(css, "--gl-ground-1", dark),
    g2: color(css, "--gl-ground-2", dark),
    dark,
    water: linear(color(css, "--gl-glass", dark)),
    screen: [window.innerWidth, window.innerHeight],
  };
};

let now: Room | null = null;
let watching = false;
const listeners = new Set<() => void>();
const same = (a: Room, b: Room) => JSON.stringify(a) === JSON.stringify(b);
const refresh = () => {
  const next = read();
  if (now && same(now, next)) return;
  now = next;
  listeners.forEach((f) => f());
};

export const room = (): Room => (now ??= read());

export function watchRoom(f: () => void) {
  if (!watching) {
    watching = true;
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refresh);
    window.addEventListener("resize", refresh);
    // Safari は CSS が届く前にスクリプトを動かすことがある。届いたら読み直す
    window.addEventListener("load", refresh);
    new MutationObserver(refresh).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  }
  listeners.add(f);
  return () => void listeners.delete(f);
}
