/** 焼いたアイコン1つ分の SVG。large は 32px 以上、small はそれより小さい表示用 */
export type IconArt = {
    id: string;
    name: string;
    large: string;
    small: string;
};
/**
 * アイコンの SVG を返す。mark は、同じページの中で重ならない文字列（SVG の中の id に付ける）。
 * 同じ id が2つあると、片方を隠したときにもう片方も消えてしまう。
 */
export declare const iconSvg: (art: IconArt, size: number, mark: string) => string;
export type IconOptions = {
    /** 選んでいる・効いているときの、水色のガラス。ふだんは無色 */
    tint?: boolean;
    /** 表示する大きさ（px）。20 以上 */
    size?: number;
};
/** アイコンの HTML を返す（React を使わないとき） */
export declare const icon: (art: IconArt, { tint, size }?: IconOptions) => string;
