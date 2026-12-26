import { type Piece, type Room } from "./renderer.js";
export declare const FINE = 3;
type Skin = Piece & {
    on?: Partial<Piece>;
};
export declare const skins: (r: Room) => Record<string, Skin>;
/**
 * 製品の色（CSS 変数 --gl-glass・--gl-ground-1・--gl-ground-2）で、部品の絵と地の景色を焼き直す。
 * 水色のまま使うなら呼ばなくてよい。昼夜や画面の大きさが変わったら、自動で焼き直す。戻り値で止める。
 * WebGL2 が使えない端末では何もしない（水色の絵のまま表示する）。
 */
export declare function startGlass(): () => void;
export {};
