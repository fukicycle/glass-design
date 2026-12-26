// React で使うときの部品。ボタンや板は CSS のクラスだけで使えるので、動きや絵の入れ替えが要るものだけを置く。
import { useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { iconSvg, type IconArt, type IconOptions } from "./icon.js";
import { vessel, type VesselHandle } from "./vessel.js";

export function Icon({
  of,
  tint = false,
  size = 24,
  className,
}: IconOptions & { of: IconArt; className?: string }) {
  const mark = useId().replace(/[^a-zA-Z0-9]/g, "");
  const html = useMemo(() => ({ __html: iconSvg(of, size, `r${mark}`) }), [of, size, mark]);
  return (
    <span
      className={["gl-icon", tint ? "gl-icon--tint" : "", className ?? ""].filter(Boolean).join(" ")}
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={html}
    />
  );
}

export function Vessel({
  fill,
  label,
  className,
  children,
}: {
  /** 水の量（0〜1）。まだ分からないときは null */
  fill: number | null;
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const box = useRef<HTMLElement>(null);
  const handle = useRef<VesselHandle | null>(null);
  useEffect(() => {
    const made = vessel(box.current!);
    handle.current = made;
    return () => made.stop();
  }, []);
  useEffect(() => {
    if (fill !== null) handle.current?.pour(fill);
  }, [fill]);
  return (
    <section ref={box} className={className ? `gl-vessel ${className}` : "gl-vessel"} aria-label={label}>
      <div className="gl-in">{children}</div>
    </section>
  );
}
