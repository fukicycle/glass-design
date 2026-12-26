export type Rgb = [number, number, number];
/** 部屋の明るさ。昼と夜で替わるもの */
export type Room = {
    g1: Rgb;
    g2: Rgb;
    dark: boolean;
    screen: [number, number];
    /** 水と色ガラスの色。光の量に直した値（0〜1）。ガラスの色はすべてここから計算する */
    water: Rgb;
};
/** その色に見えるために、ガラスや水が吸う光の量（厚いほど濃くなる） */
export declare const absorb: (c: Rgb, k: number) => Rgb;
/** 色ガラスが内側から返す光。二乗すると、色の鮮やかさが増す */
export declare const shine: (c: Rgb, k: number) => Rgb;
export type Piece = {
    /** 大きさと、影や光がはみ出す分（px） */
    w: number;
    h: number;
    margin: number;
    radius: number;
    /** 面取りの幅・厚み・まんなかのふくらみ */
    bevel: number;
    thick: number;
    pillow?: number;
    /** 底板の厚みと、地からの浮き。押すと浮きが減る */
    base?: number;
    gap: number;
    /** ガラスが吸う色（0 で無色） */
    tint?: Rgb;
    /** 色ガラスが内側から返す光 */
    body?: Rgb;
    /** 画面の中での中心。渡さなければ、模様のない地の上に置いたものとして描く */
    at?: [number, number];
    /** 器：空洞の縁までの距離・奥行き・水面の高さ（中心から下向き px）。full なら空洞ぜんぶが水 */
    vessel?: {
        inset: number;
        depth: number;
        level: number;
        full?: boolean;
        sigma: Rgb;
    };
};
/** 使えない端末では null（その場合は、焼いてある絵と CSS だけのガラスになる） */
export declare function glassRenderer(): {
    canvas: HTMLCanvasElement;
    lost: () => boolean;
    /** ガラスを1つ描く。結果は canvas の左上から scale 倍の大きさ */
    piece(x: Piece, r: Room, scale: number): HTMLCanvasElement;
    /** 地の景色 */
    ground(r: Room, scale: number): HTMLCanvasElement;
} | null;
