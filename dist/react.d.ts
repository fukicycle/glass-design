import { type ReactNode } from "react";
import { type IconArt, type IconOptions } from "./icon.js";
export declare function Icon({ of, tint, size, className, }: IconOptions & {
    of: IconArt;
    className?: string;
}): import("react").JSX.Element;
export declare function Vessel({ fill, label, className, children, }: {
    /** 水の量（0〜1）。まだ分からないときは null */
    fill: number | null;
    label: string;
    className?: string;
    children?: ReactNode;
}): import("react").JSX.Element;
