/**
 * The grounds a screenshot tool's card can stand on. Each is a diagonal
 * gradient with a few soft colour blooms over it, drawn on the canvas. The
 * swatches in the picker are drawn by the same function, so a swatch is the
 * ground in small.
 */
export type Background = {
  id: string;
  label: string;
  /** Diagonal, top left to bottom right. */
  stops: string[];
  /** Soft round blooms: centre and radius as fractions of the canvas. */
  blooms: { x: number; y: number; r: number; color: string }[];
};

export const backgrounds: Background[] = [
  {
    id: "mist",
    label: "Mist",
    stops: ["#e6e9f1", "#dde2ec"],
    blooms: [
      { x: 0.92, y: 0.05, r: 0.55, color: "rgba(171, 197, 236, 0.85)" },
      { x: 0.9, y: 0.95, r: 0.5, color: "rgba(240, 214, 214, 0.9)" },
      { x: 0.05, y: 0.75, r: 0.45, color: "rgba(229, 226, 240, 0.9)" },
    ],
  },
  {
    id: "indigo",
    label: "Indigo",
    stops: ["#232b94", "#3846d6"],
    blooms: [
      { x: 0.9, y: 0, r: 0.7, color: "rgba(120, 140, 255, 0.55)" },
      { x: 0.05, y: 1, r: 0.5, color: "rgba(20, 24, 90, 0.5)" },
    ],
  },
  {
    id: "peach",
    label: "Peach",
    stops: ["#fde4d6", "#f6cbd9"],
    blooms: [
      { x: 0.1, y: 0.1, r: 0.5, color: "rgba(255, 236, 200, 0.9)" },
      { x: 0.95, y: 0.9, r: 0.55, color: "rgba(233, 180, 220, 0.7)" },
    ],
  },
  {
    id: "mint",
    label: "Mint",
    stops: ["#d8f1e8", "#d2e4f6"],
    blooms: [
      { x: 0.05, y: 0.05, r: 0.5, color: "rgba(196, 240, 214, 0.9)" },
      { x: 0.95, y: 0.95, r: 0.55, color: "rgba(186, 210, 245, 0.8)" },
    ],
  },
  {
    id: "sunset",
    label: "Sunset",
    stops: ["#ff9a7a", "#e2508f"],
    blooms: [
      { x: 0.1, y: 0, r: 0.6, color: "rgba(255, 196, 120, 0.75)" },
      { x: 1, y: 1, r: 0.6, color: "rgba(140, 60, 200, 0.45)" },
    ],
  },
  {
    id: "night",
    label: "Night",
    stops: ["#0d1120", "#1a2140"],
    blooms: [
      { x: 0.85, y: 0.1, r: 0.6, color: "rgba(58, 70, 200, 0.45)" },
      { x: 0.1, y: 0.95, r: 0.5, color: "rgba(120, 60, 160, 0.3)" },
    ],
  },
];

/** Fills the whole canvas with the ground. */
export function paintBackground(
  ctx: CanvasRenderingContext2D,
  background: Background,
  width: number,
  height: number,
) {
  const linear = ctx.createLinearGradient(0, 0, width, height);
  background.stops.forEach((color, i) =>
    linear.addColorStop(i / Math.max(1, background.stops.length - 1), color),
  );
  ctx.fillStyle = linear;
  ctx.fillRect(0, 0, width, height);

  const size = Math.max(width, height);
  for (const bloom of background.blooms) {
    const x = bloom.x * width;
    const y = bloom.y * height;
    const radial = ctx.createRadialGradient(x, y, 0, x, y, bloom.r * size);
    radial.addColorStop(0, bloom.color);
    radial.addColorStop(1, bloom.color.replace(/[\d.]+\)$/, "0)"));
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);
  }
}
