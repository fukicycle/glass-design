import { jsx as _jsx } from "react/jsx-runtime";
// React で使うときの部品。ボタンや板は CSS のクラスだけで使えるので、動きや絵の入れ替えが要るものだけを置く。
import { useEffect, useId, useMemo, useRef } from "react";
import { iconSvg } from "./icon.js";
import { vessel } from "./vessel.js";
export function Icon({ of, tint = false, size = 24, className, }) {
    const mark = useId().replace(/[^a-zA-Z0-9]/g, "");
    const html = useMemo(() => ({ __html: iconSvg(of, size, `r${mark}`) }), [of, size, mark]);
    return (_jsx("span", { className: ["gl-icon", tint ? "gl-icon--tint" : "", className ?? ""].filter(Boolean).join(" "), style: { width: size, height: size }, "aria-hidden": "true", dangerouslySetInnerHTML: html }));
}
export function Vessel({ fill, label, className, children, }) {
    const box = useRef(null);
    const handle = useRef(null);
    useEffect(() => {
        const made = vessel(box.current);
        handle.current = made;
        return () => made.stop();
    }, []);
    useEffect(() => {
        if (fill !== null)
            handle.current?.pour(fill);
    }, [fill]);
    return (_jsx("section", { ref: box, className: className ? `gl-vessel ${className}` : "gl-vessel", "aria-label": label, children: _jsx("div", { className: "gl-in", children: children }) }));
}
