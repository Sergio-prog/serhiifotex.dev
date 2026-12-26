import { useEffect, useRef } from "react";
import { isSnowSeason } from "../utils/season";

export default function Snow() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!host || reducedMotion || !isSnowSeason(new Date())) return;

    let disposed = false;
    let stop: (() => void) | undefined;

    import("../snow/renderer").then(({ startSnow }) => {
      if (!disposed) stop = startSnow(host);
    });

    return () => {
      disposed = true;
      stop?.();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-30 w-full overflow-hidden"
    />
  );
}
