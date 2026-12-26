export type VesselHandle = {
    /** 水の量（0〜1）を変える */
    pour: (fill: number) => void;
    /** 片づける（画面から外すとき） */
    stop: () => void;
};
/** .gl-vessel を付けた要素を、水の入る器にする。大きさは CSS で決める（高さ 336 が基準） */
export declare function vessel(el: HTMLElement, fill?: number | null): VesselHandle;
