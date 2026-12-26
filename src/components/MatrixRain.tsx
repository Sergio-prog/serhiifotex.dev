import { useEffect, useRef } from "react";
import { classNames } from "../utils/classnames";
import { isSnowSeason } from "../utils/season";

const GLYPHS =
  "アイウエオカキクケコサシスセソタチツテト0123456789<>/{}[]$#*+=";
const FONT_SIZE = 14;

export default function MatrixRain({ storm = false }: { storm?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isSnowSeason(new Date())) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const stepMs = storm ? 42 : 90;
    const brightChance = storm ? 0.18 : 0.1;
    const hasCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let drops: number[] = [];
    let columns = 0;
    let canvasWidth = 0;
    let canvasHeight = 0;

    const resize = () => {
      const nextWidth = Math.round(canvas.clientWidth);
      const nextHeight = Math.round(canvas.clientHeight);

      if (!nextWidth || !nextHeight) return;

      // Mobile Safari reports resize events while its browser chrome expands and
      // collapses during a touch scroll. Re-sizing the canvas in response clears
      // it and used to randomize every drop, which looked like a full refresh.
      if (hasCoarsePointer && canvasWidth === nextWidth) return;

      const dpr = window.devicePixelRatio || 1;
      const previousDrops = drops;

      canvas.width = nextWidth * dpr;
      canvas.height = nextHeight * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.font = `${FONT_SIZE}px monospace`;
      columns = Math.ceil(nextWidth / FONT_SIZE);
      drops = Array.from(
        { length: columns },
        (_, index) =>
          previousDrops[index] ??
          Math.random() * -(nextHeight / FONT_SIZE)
      );
      canvasWidth = nextWidth;
      canvasHeight = nextHeight;
    };

    resize();
    window.addEventListener("resize", resize);

    let last = 0;
    let frame = 0;

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);

      if (time - last < stepMs) return;
      last = time;

      context.fillStyle = "rgba(34, 40, 49, 0.18)";
      context.fillRect(0, 0, canvasWidth, canvasHeight);

      for (let i = 0; i < columns; i++) {
        const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        const y = drops[i] * FONT_SIZE;

        context.fillStyle =
          Math.random() < brightChance
            ? "#f4e7c5"
            : "rgba(223, 208, 184, 0.5)";
        context.fillText(glyph, i * FONT_SIZE, y);

        if (y > canvasHeight && Math.random() > 0.97) {
          drops[i] = 0;
        }

        drops[i] += 1;
      }
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [storm]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={classNames(
        "pointer-events-none transition-opacity duration-1000",
        storm
          ? "fixed inset-0 z-40 h-screen w-full opacity-60"
          : "absolute inset-x-0 top-0 h-[620px] w-full opacity-20 [mask-image:linear-gradient(to_bottom,black,black_18%,transparent_92%)]"
      )}
    />
  );
}
