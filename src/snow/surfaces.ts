export const CELL = 4;
export const PIXEL = CELL / 2;

export interface Surfaces {
  cols: number;
  rows: number;
  solid: Uint8Array;
  mask: Uint8Array;
}

const MIN_COVERAGE = 250;
const MIN_CARD_SIZE = 16;

export function scanSurfaces(root: HTMLElement, host: HTMLElement): Surfaces {
  const bounds = root.getBoundingClientRect();
  const cols = Math.ceil(bounds.width / CELL);
  const rows = Math.ceil(bounds.height / CELL);
  const width = cols * 2;
  const height = rows * 2;
  const context = createLayer(width, height, bounds);

  for (const child of root.children) {
    if (child !== host) scanElement(child, context, bounds.width);
  }

  const pixels = context.getImageData(0, 0, width, height).data;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) {
    if (pixels[i * 4 + 3] >= MIN_COVERAGE) mask[i] = 1;
  }

  const solid = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const bottomLeft = (y * 2 + 1) * width + x * 2;
      solid[y * cols + x] = mask[bottomLeft] & mask[bottomLeft + 1];
    }
  }

  return { cols, rows, solid, mask };
}

function createLayer(width: number, height: number, origin: DOMRect) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.scale(1 / PIXEL, 1 / PIXEL);
  context.translate(-origin.left, -origin.top);
  return context;
}

function scanElement(element: Element, context: CanvasRenderingContext2D, pageWidth: number) {
  const style = getComputedStyle(element);

  if (
    style.display === "none" ||
    style.visibility === "hidden" ||
    style.position === "fixed" ||
    style.pointerEvents === "none" ||
    Number(style.opacity) < 0.1
  ) {
    return;
  }

  const rect = element.getBoundingClientRect();
  const outline = new Path2D();
  outline.roundRect(rect.left, rect.top, rect.width, rect.height, cornerRadii(style, rect));

  if (isCard(style, rect, element, pageWidth)) context.fill(outline);

  context.save();
  if (style.overflowY !== "visible") context.clip(outline);
  for (const child of element.children) {
    if (!(child instanceof SVGElement)) scanElement(child, context, pageWidth);
  }
  context.restore();
}

function isCard(style: CSSStyleDeclaration, rect: DOMRect, element: Element, pageWidth: number) {
  if (rect.width < MIN_CARD_SIZE || rect.height < MIN_CARD_SIZE) return false;
  if (rect.width >= pageWidth) return false;
  if (element.matches("img, video, canvas")) return true;
  if (style.display === "inline") return false;

  const hasFrame =
    parseFloat(style.borderTopWidth) > 0 &&
    parseFloat(style.borderLeftWidth) > 0 &&
    alphaOf(style.borderTopColor) > 0.05;

  return hasFrame || alphaOf(style.backgroundColor) > 0.2;
}

function alphaOf(color: string) {
  if (color === "transparent") return 0;
  if (!color.startsWith("rgba") && !color.includes("/")) return 1;
  return Number(color.match(/([\d.]+)\s*\)$/)?.[1] ?? 1);
}

function cornerRadii(style: CSSStyleDeclaration, rect: DOMRect) {
  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map((radius) => {
    const value = parseFloat(radius) || 0;
    return radius.endsWith("%") ? (value / 100) * rect.width : value;
  });
}
