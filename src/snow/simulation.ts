import { CELL, type Surfaces } from "./surfaces";

const GRAVITY = 300;
const PAGE_AREA_PER_FLAKE = 9500;
const MAX_FLAKES = 1000;
const MAX_SLABS = 160;
const MAX_POWDER = 400;
const CARD_STRENGTH = 4;
const FLOOR_STRENGTH = 6;
const LOAD_WINDOW = 3;
const FRACTURE_THRESHOLD = 0.5;
const FRACTURE_SPEED = 45;
const RESIDUE_CHANCE = 0.4;
const SLAB_DEPOSIT_CHANCE = 0.4;
const EROSION_RATE = 5;
const ROLL_DISTANCE = 5;
const CLING_DISTANCE = 7;
const CLING_CHANCE = 0.8;

export const FLAKE_KINDS = [
  { share: 0.34, mound: [1], terminalVelocity: 26 },
  { share: 0.38, mound: [4, 2], terminalVelocity: 32 },
  { share: 0.19, mound: [6, 4], terminalVelocity: 39 },
  { share: 0.09, mound: [7, 5, 3], terminalVelocity: 45 },
];

export interface View {
  top: number;
  height: number;
}

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  catchY: number;
  solid: boolean;
}

export interface Flake extends Body {
  kind: number;
  opacity: number;
  swayPhase: number;
  swayRate: number;
}

export interface Slab extends Body {
  cells: { dx: number; dy: number }[];
  drag: number;
  hold: number;
}

export interface Powder {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export class SnowSimulation {
  flakes: Flake[] = [];
  slabs: Slab[] = [];
  powder: Powder[] = [];
  snow: Uint8Array;
  dirty = new Set<number>();

  private unsettled = new Set<number>();
  private time = Math.random() * 100;

  constructor(private surfaces: Surfaces) {
    this.snow = new Uint8Array(surfaces.cols * surfaces.rows);
    this.populate();
  }

  get cols() {
    return this.surfaces.cols;
  }

  get rows() {
    return this.surfaces.rows;
  }

  replaceSurfaces(next: Surfaces) {
    const previous = this.snow;
    const { cols, rows } = this.surfaces;

    this.surfaces = next;
    this.snow = new Uint8Array(next.cols * next.rows);
    this.unsettled.clear();
    this.dirty.clear();

    for (let y = 0; y < Math.min(rows, next.rows); y++) {
      for (let x = 0; x < Math.min(cols, next.cols); x++) {
        const index = y * next.cols + x;
        if (previous[y * cols + x] && !next.solid[index]) {
          this.snow[index] = 1;
          this.unsettled.add(index);
        }
      }
    }

    this.populate();
  }

  step(dt: number, view: View) {
    this.time += dt;

    for (const flake of this.flakes) {
      if (this.advanceFlake(flake, dt)) this.respawn(flake, view);
    }

    this.slabs = this.slabs.filter((slab) => !this.advanceSlab(slab, dt));
    this.powder = this.powder.filter((speck) => this.advancePowder(speck, dt));
    this.dropUnsupported();
  }

  isSnow(x: number, y: number) {
    return this.contains(x, y) && this.snow[y * this.cols + x] > 0;
  }

  coversGap(x: number, y: number) {
    return this.surfaces.solid[y * this.cols + x] > 0 && this.isSnow(x, y - 1);
  }

  isMasked(pixelX: number, pixelY: number) {
    return this.surfaces.mask[pixelY * this.cols * 2 + pixelX] > 0;
  }

  private contains(x: number, y: number) {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  private occupied(x: number, y: number) {
    if (x < 0 || x >= this.cols || y < 0) return false;
    if (y >= this.rows) return true;
    const index = y * this.cols + x;
    return this.surfaces.solid[index] > 0 || this.snow[index] > 0;
  }

  private populate() {
    const width = this.cols * CELL;
    const height = this.rows * CELL;
    const count = Math.min(MAX_FLAKES, Math.round((width * height) / PAGE_AREA_PER_FLAKE));

    this.flakes.length = Math.min(this.flakes.length, count);
    while (this.flakes.length < count) {
      this.flakes.push(createFlake(Math.random() * width, Math.random() * height));
    }
  }

  private wind(x: number, y: number) {
    const breeze = 9 * Math.sin(this.time * 0.13) + 6 * Math.sin(this.time * 0.37 + 1);
    const eddy = Math.sin(x * 0.009 + this.time * 0.5) * Math.cos(y * 0.007 - this.time * 0.3);
    return breeze + eddy * 9;
  }

  private advanceFlake(flake: Flake, dt: number) {
    const drag = GRAVITY / FLAKE_KINDS[flake.kind].terminalVelocity;
    const sway = Math.sin(this.time * flake.swayRate + flake.swayPhase);
    const airX = this.wind(flake.x, flake.y) + sway * 16;
    const airY = Math.abs(sway) * -8;

    flake.vx += (airX - flake.vx) * Math.min(1, drag * dt);
    flake.vy += (GRAVITY - drag * (flake.vy - airY)) * dt;

    const width = this.cols * CELL;
    const nextX = (flake.x + flake.vx * dt + width) % width;
    const nextY = flake.y + flake.vy * dt;
    const column = Math.floor(nextX / CELL);
    const row = Math.floor(nextY / CELL);

    flake.solid ||= flake.y >= flake.catchY && this.isOpenSky(flake.x, flake.y);

    if (flake.solid && this.occupied(column, row)) {
      const fromColumn = Math.floor(flake.x / CELL);

      if (!this.occupied(fromColumn, row)) {
        flake.vx *= -0.3;
        flake.y = nextY;
        return false;
      }

      this.land(flake, fromColumn, row - 1);
      return true;
    }

    flake.x = nextX;
    flake.y = nextY;
    return row >= this.rows + 2;
  }

  private isOpenSky(x: number, y: number) {
    const column = Math.floor(x / CELL);
    const row = Math.floor(y / CELL);
    if (!this.contains(column, row)) return false;
    return !this.occupied(column, row);
  }

  private respawn(flake: Flake, view: View) {
    const height = this.rows * CELL;
    const reachedFloor = flake.y >= height - CELL * 10;
    let y = reachedFloor ? -Math.random() * 40 : flake.y - Math.random() * view.height;

    if (y > view.top - 20 && y < view.top + view.height) {
      y = view.top - 20 - Math.random() * 40;
    }

    Object.assign(flake, createFlake(Math.random() * this.cols * CELL, y));
  }

  private land(flake: Flake, column: number, row: number) {
    const { mound } = FLAKE_KINDS[flake.kind];
    const neighbor = this.findNearbySnow(column, row);

    if (neighbor === undefined && mound.length === 1) return;

    const center = neighbor !== undefined && Math.random() < CLING_CHANCE ? neighbor : column;

    for (const width of mound) {
      const start = center - Math.floor(width / 2);
      for (let offset = 0; offset < width; offset++) this.accrete(start + offset, row);
    }

    this.relieve(center, row);
  }

  private findNearbySnow(x: number, y: number) {
    for (let distance = 0; distance <= CLING_DISTANCE; distance++) {
      for (const neighbor of [x - distance, x + distance]) {
        if (this.isSnow(neighbor, y) || this.isSnow(neighbor, y + 1)) return neighbor;
      }
    }

    return undefined;
  }

  private findSurface(x: number, y: number) {
    let row = y;
    while (row > y - 3 && this.occupied(x, row)) row--;
    while (row < y + 3 && !this.occupied(x, row + 1)) row++;
    return !this.occupied(x, row) && this.occupied(x, row + 1) ? row : undefined;
  }

  private accrete(startX: number, startY: number) {
    let x = startX;
    let y = startY;

    for (let roll = 0; roll < ROLL_DISTANCE; roll++) {
      const surface = this.findSurface(x, y);
      if (surface === undefined || !this.contains(x, surface)) return;

      y = surface;
      const downhill = this.downhill(x, y);

      if (!downhill) {
        this.place(x, y);
        this.fillNotches(x, y);
        return;
      }

      x += downhill;
    }
  }

  private downhill(x: number, y: number) {
    const directions = Math.random() < 0.5 ? [-1, 1] : [1, -1];
    if (!this.isSnow(x, y + 1)) return directions.find((side) => this.slopesDown(x, y, side)) ?? 0;

    const reach = this.isSnow(x, y + 2) ? 2 : 1;

    for (let distance = 1; distance <= reach; distance++) {
      for (const direction of directions) {
        if (!this.occupied(x + distance * direction, y + 1)) return direction;
      }
    }

    return 0;
  }

  private slopesDown(x: number, y: number, side: number) {
    if (!this.contains(x + side, y) || this.occupied(x + side, y + 1)) return false;
    return !this.occupied(x + side, y + 2) || !this.occupied(x + side * 2, y + 2);
  }

  private fillNotches(x: number, y: number) {
    for (const side of [-1, 1]) {
      const notch = x + side;
      if (
        this.contains(notch, y) &&
        !this.occupied(notch, y) &&
        this.occupied(notch, y + 1) &&
        this.occupied(notch + side, y)
      ) {
        this.place(notch, y);
      }
    }
  }

  private place(x: number, y: number) {
    this.snow[y * this.cols + x] = 1;
    this.markDirty(x, y);
  }

  private clear(x: number, y: number) {
    this.snow[y * this.cols + x] = 0;
    this.markDirty(x, y);
    if (this.isSnow(x, y - 1)) this.unsettled.add((y - 1) * this.cols + x);
  }

  private markDirty(x: number, y: number) {
    this.dirty.add(y * this.cols + x);
    if (y + 1 < this.rows) this.dirty.add((y + 1) * this.cols + x);
  }

  private measureColumn(x: number, y: number) {
    let top = y;
    while (this.isSnow(x, top - 1)) top--;
    while (top < y + 4 && !this.isSnow(x, top)) top++;

    let base = top;
    while (this.isSnow(x, base)) base++;

    const strength = base < this.rows ? CARD_STRENGTH : FLOOR_STRENGTH;

    return { top, base, load: base - top, strength };
  }

  private relieve(x: number, y: number) {
    const center = this.measureColumn(x, y);
    if (!center.load) return;

    if (center.base >= this.rows) {
      if (center.load > center.strength) this.clear(x, center.top);
      return;
    }

    let load = 0;
    let samples = 0;
    for (let dx = -LOAD_WINDOW; dx <= LOAD_WINDOW; dx++) {
      const column = this.measureColumn(x + dx, y);
      if (!column.load || Math.abs(column.base - center.base) > 2) continue;
      load += column.load;
      samples++;
    }

    const flaw = 0.85 + 0.3 * hash(x, center.base);
    if (load / samples > center.strength * flaw) this.fracture(x, center.base);
  }

  private fracture(origin: number, originBase: number) {
    const bases = new Map([[origin, originBase]]);

    for (const direction of [-1, 1]) {
      let base = originBase;

      for (let x = origin + direction; x >= 0 && x < this.cols; x += direction) {
        const column = this.measureColumn(x, base - 1);
        const holds = column.load < Math.max(2, column.strength * FRACTURE_THRESHOLD);
        if (holds || Math.abs(column.base - base) > 2) break;

        base = column.base;
        bases.set(x, base);
      }
    }

    const columns = [...bases.keys()].sort((a, b) => a - b);

    for (let start = 0; start < columns.length; ) {
      const size = 4 + Math.floor(Math.random() * 5);
      const segment = columns.slice(start, start + size);
      const residue = Math.random() < RESIDUE_CHANCE ? 1 : 0;
      const cells: { x: number; y: number }[] = [];

      for (const x of segment) {
        for (let y = bases.get(x)! - 1 - residue; this.isSnow(x, y); y--) cells.push({ x, y });
      }

      const distance = Math.min(...segment.map((x) => Math.abs(x - origin)));
      this.detach(cells, distance / FRACTURE_SPEED);
      start += size;
    }
  }

  private detach(cells: { x: number; y: number }[], hold: number) {
    if (!cells.length) return;

    for (const { x, y } of cells) this.clear(x, y);
    if (this.slabs.length >= MAX_SLABS) return;

    const left = Math.min(...cells.map((cell) => cell.x));
    const bottom = Math.max(...cells.map((cell) => cell.y));

    this.slabs.push({
      x: left * CELL,
      y: bottom * CELL,
      vx: (Math.random() - 0.5) * 14,
      vy: 0,
      catchY: (bottom + 3) * CELL,
      solid: false,
      cells: cells.map(({ x, y }) => ({ dx: x - left, dy: y - bottom })),
      drag: 1.5 + Math.random() * 0.5,
      hold,
    });
  }

  private advanceSlab(slab: Slab, dt: number) {
    if (slab.hold > 0) {
      slab.hold -= dt;
      return false;
    }

    slab.vy += (GRAVITY - slab.drag * slab.vy) * dt;
    slab.vx += (this.wind(slab.x, slab.y) * 0.3 - slab.vx) * slab.drag * 0.4 * dt;
    slab.x += slab.vx * dt;
    slab.y += slab.vy * dt;

    if (slab.cells.length > 1 && Math.random() < EROSION_RATE * dt) this.erode(slab);

    const column = Math.round(slab.x / CELL);
    const row = Math.floor(slab.y / CELL);
    if (row >= this.rows + 8) return true;

    slab.solid ||=
      slab.y >= slab.catchY &&
      slab.cells.every(({ dx, dy }) => this.isOpenSky((column + dx) * CELL, (row + dy) * CELL));

    const landed =
      slab.solid && slab.cells.some(({ dx, dy }) => this.occupied(column + dx, row + dy + 1));
    if (landed) this.shatter(slab, column, row);
    return landed;
  }

  private erode(slab: Slab) {
    const highest = Math.min(...slab.cells.map((cell) => cell.dy));
    const index = slab.cells.findIndex((cell) => cell.dy === highest);
    const [cell] = slab.cells.splice(index, 1);
    this.puff(slab.x + cell.dx * CELL, slab.y + cell.dy * CELL, 2, slab.vy * 0.3);
  }

  private shatter(slab: Slab, column: number, row: number) {
    const landed = new Set<number>();

    for (const { dx, dy } of slab.cells) {
      const x = column + dx;
      const y = row + dy;

      if (Math.random() < SLAB_DEPOSIT_CHANCE) {
        this.accrete(x, y);
        landed.add(x);
      } else {
        this.puff(x * CELL, y * CELL, 1, -18);
      }
    }

    for (const x of landed) this.relieve(x, row);
  }

  private puff(x: number, y: number, count: number, vy: number) {
    for (let i = 0; i < count && this.powder.length < MAX_POWDER; i++) {
      this.powder.push({
        x: x + Math.random() * CELL,
        y: y + Math.random() * CELL,
        vx: (Math.random() - 0.5) * 70,
        vy: vy - Math.random() * 16,
        life: 0.5 + Math.random() * 0.7,
      });
    }
  }

  private advancePowder(speck: Powder, dt: number) {
    speck.vx += (this.wind(speck.x, speck.y) - speck.vx) * 3.5 * dt;
    speck.vy += (24 - speck.vy) * 3.5 * dt;
    speck.x += speck.vx * dt;
    speck.y += speck.vy * dt;
    speck.life -= dt;
    return speck.life > 0;
  }

  private dropUnsupported() {
    if (!this.unsettled.size) return;

    const cells = [...this.unsettled];
    this.unsettled.clear();

    for (const index of cells) {
      const x = index % this.cols;
      const y = Math.floor(index / this.cols);
      if (this.snow[index] && !this.occupied(x, y + 1)) this.detach([{ x, y }], 0);
    }
  }
}

function pickKind() {
  let roll = Math.random();
  const kind = FLAKE_KINDS.findIndex(({ share }) => (roll -= share) < 0);
  return Math.max(0, kind);
}

function createFlake(x: number, y: number): Flake {
  const kind = pickKind();

  return {
    x,
    y,
    vx: 0,
    vy: FLAKE_KINDS[kind].terminalVelocity,
    catchY: y + Math.random() * window.innerHeight,
    solid: false,
    kind,
    opacity: 0.3 + Math.random() * 0.3,
    swayPhase: Math.random() * Math.PI * 2,
    swayRate: 0.7 + Math.random() * 0.9,
  };
}

export function hash(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}
