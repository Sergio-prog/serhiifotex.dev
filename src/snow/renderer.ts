import { SnowSimulation, hash, type View } from "./simulation";
import { createSprites } from "./sprites";
import { CELL, PIXEL, scanSurfaces } from "./surfaces";

const STEP = 1 / 60;
const MAX_FRAME = 0.05;
const RESCAN_DELAY = 200;

const CREST = "rgb(200 208 218 / 0.65)";
const PACKED = "rgb(172 183 200 / 0.65)";
const SPECKLE = "rgb(134 151 180 / 0.65)";
const SPECKLE_SHARE = 0.16;

export function startSnow(host: HTMLElement) {
  const root = host.parentElement!;
  const pile = createLayer(host);
  const air = createLayer(host);
  const sprites = createSprites();

  let simulation: SnowSimulation | undefined;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let rescanTimeout = 0;
  let paintedBand: [number, number] = [0, 0];

  const readView = (): View => ({
    top: -root.getBoundingClientRect().top,
    height: window.innerHeight,
  });

  const rescan = () => {
    const surfaces = scanSurfaces(root, host);
    if (!surfaces.cols || !surfaces.rows) return;

    host.style.height = `${root.getBoundingClientRect().height}px`;
    resizeLayer(pile, surfaces.cols * 2, surfaces.rows * 2);
    resizeLayer(air, surfaces.cols * 2, surfaces.rows * 2);

    if (simulation) {
      simulation.replaceSurfaces(surfaces);
      paintPile(pile, simulation);
    } else {
      simulation = new SnowSimulation(surfaces);
      frame = requestAnimationFrame(tick);
    }
  };

  const scheduleRescan = () => {
    window.clearTimeout(rescanTimeout);
    rescanTimeout = window.setTimeout(rescan, RESCAN_DELAY);
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (!simulation) return;

    clock += last ? Math.min((now - last) / 1000, MAX_FRAME) : 0;
    last = now;

    const view = readView();
    while (clock >= STEP) {
      simulation.step(STEP, view);
      clock -= STEP;
    }

    for (const index of simulation.dirty) paintCell(pile, simulation, index);
    simulation.dirty.clear();

    air.clearRect(0, paintedBand[0], air.canvas.width, paintedBand[1] - paintedBand[0]);
    paintedBand = [
      Math.floor((view.top - view.height / 2) / PIXEL),
      Math.ceil((view.top + view.height * 1.5) / PIXEL),
    ];
    paintAir(air, simulation, sprites, paintedBand);
  };

  const observer = new ResizeObserver(scheduleRescan);

  document.fonts.ready.then(() => observer.observe(root));
  root.addEventListener("animationend", scheduleRescan);

  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(rescanTimeout);
    observer.disconnect();
    root.removeEventListener("animationend", scheduleRescan);
    host.replaceChildren();
  };
}

function createLayer(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;left:0;top:0;max-width:none;image-rendering:pixelated";
  host.append(canvas);
  return canvas.getContext("2d")!;
}

function resizeLayer({ canvas }: CanvasRenderingContext2D, width: number, height: number) {
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${width * PIXEL}px`;
  canvas.style.height = `${height * PIXEL}px`;
}

function paintPile(context: CanvasRenderingContext2D, simulation: SnowSimulation) {
  for (let index = 0; index < simulation.snow.length; index++) {
    if (!simulation.snow[index]) continue;
    paintCell(context, simulation, index);
    if (index + simulation.cols < simulation.snow.length) {
      paintCell(context, simulation, index + simulation.cols);
    }
  }
}

function paintCell(context: CanvasRenderingContext2D, simulation: SnowSimulation, index: number) {
  const x = index % simulation.cols;
  const y = Math.floor(index / simulation.cols);

  context.clearRect(x * 2, y * 2, 2, 2);
  if (!simulation.snow[index] && !simulation.coversGap(x, y)) return;

  const speckled = simulation.snow[index] && hash(x, y) < SPECKLE_SHARE;
  context.fillStyle = !simulation.isSnow(x, y - 1) ? CREST : speckled ? SPECKLE : PACKED;

  for (const pixelY of [y * 2, y * 2 + 1]) {
    for (const pixelX of [x * 2, x * 2 + 1]) {
      if (!simulation.isMasked(pixelX, pixelY)) context.fillRect(pixelX, pixelY, 1, 1);
    }
  }
}

function paintAir(
  context: CanvasRenderingContext2D,
  simulation: SnowSimulation,
  sprites: HTMLCanvasElement[],
  [from, to]: [number, number]
) {
  const visible = (y: number) => y >= from * PIXEL && y < to * PIXEL;

  for (const flake of simulation.flakes) {
    if (!visible(flake.y)) continue;
    const sprite = sprites[flake.kind];
    const offset = sprite.width / 2;
    context.globalAlpha = flake.opacity;
    context.drawImage(
      sprite,
      Math.round(flake.x / PIXEL - offset),
      Math.round(flake.y / PIXEL - offset)
    );
  }

  context.globalAlpha = 1;
  context.fillStyle = PACKED;
  for (const slab of simulation.slabs) {
    if (!visible(slab.y)) continue;
    const x = Math.round(slab.x / PIXEL);
    const y = Math.round(slab.y / PIXEL);
    const size = CELL / PIXEL;
    for (const { dx, dy } of slab.cells) context.fillRect(x + dx * size, y + dy * size, size, size);
  }

  for (const speck of simulation.powder) {
    if (!visible(speck.y)) continue;
    context.globalAlpha = Math.min(0.45, speck.life);
    context.fillRect(Math.round(speck.x / PIXEL), Math.round(speck.y / PIXEL), 1, 1);
  }

  context.globalAlpha = 1;
}
