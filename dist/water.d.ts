export type Water = {
    /** 底からの高さ（px）と、その速さ */
    level: number;
    speed: number;
    /** 器の端での、水平からのずれ（px）と、その速さ。＋で左が下がる */
    tilt: number;
    swing: number;
};
export declare const stillWater: (level: number) => Water;
export declare const FRAME: number;
/** 目標の高さで静まるまでの動き。FRAME 秒ごとの様子が並び、最後は必ず静かな水 */
export declare function settle(from: Water, target: number): Water[];
