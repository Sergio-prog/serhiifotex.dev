const ARM = "#ccd3da";
const CORE = "#9aabc4";

const SPRITES = [
  ["#"],
  [
    ".#.",
    "#o#",
    ".#.",
  ],
  [
    "#.#.#",
    ".#o#.",
    "#ooo#",
    ".#o#.",
    "#.#.#",
  ],
  [
    "...#...",
    ".#.#.#.",
    "..#o#..",
    "##ooo##",
    "..#o#..",
    ".#.#.#.",
    "...#...",
  ],
].map((rows) => rasterize(rows));

function rasterize(rows: string[]) {
  return rows.flatMap((row, y) =>
    [...row].flatMap((pixel, x) => (pixel === "." ? [] : [{ x, y, core: pixel === "o" }]))
  );
}

export function createSprites() {
  return SPRITES.map((pixels) => {
    const size = Math.max(...pixels.map(({ x }) => x)) + 1;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const context = canvas.getContext("2d")!;
    for (const { x, y, core } of pixels) {
      context.fillStyle = core ? CORE : ARM;
      context.fillRect(x, y, 1, 1);
    }

    return canvas;
  });
}
