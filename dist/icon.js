/**
 * アイコンの SVG を返す。mark は、同じページの中で重ならない文字列（SVG の中の id に付ける）。
 * 同じ id が2つあると、片方を隠したときにもう片方も消えてしまう。
 */
export const iconSvg = (art, size, mark) => (size < 32 ? art.small : art.large).replaceAll("gx-", `gx${mark}-`);
let count = 0;
/** アイコンの HTML を返す（React を使わないとき） */
export const icon = (art, { tint = false, size = 24 } = {}) => `<span class="gl-icon${tint ? " gl-icon--tint" : ""}" style="width:${size}px;height:${size}px" aria-hidden="true">${iconSvg(art, size, `v${count++}`)}</span>`;
