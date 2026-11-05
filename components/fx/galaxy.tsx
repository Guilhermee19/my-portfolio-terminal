"use client";

import {
  drawSprite,
  drawText,
  usePixelCanvas,
  type PixelFrame,
} from "./use-pixel-canvas";

const TOWEL = [
  "#########",
  "#########",
  "+++++++++",
  "#########",
  "#########",
  "+++++++++",
  "#########",
  "#.#.#.#.#",
];
const TOWEL_PALETTE = { "#": "#ffd54a", "+": "#ff7a59" };

const WHALE = [
  "....#######...#",
  "..###########.#",
  ".#*###########.",
  "###############",
  ".+++++++++####.",
  "...+++++++.....",
];
const WHALE_PALETTE = { "#": "#6fa8dc", "+": "#d7e9f7", "*": "#040818" };

const PETUNIAS = [
  ".*.*.*.",
  "*.*.*.*",
  ".*.*.*.",
  ".#####.",
  "..###..",
];
const PETUNIAS_PALETTE = { "#": "#c98a5a", "*": "#ff8fc7" };

type Kind = "towel" | "whale" | "petunias" | "answer";
/** A baleia e as petúnias caem, como no livro; o resto só flutua. */
const KINDS: Kind[] = ["answer", "towel", "whale", "answer", "towel", "petunias"];
const STAR_COUNT = 70;

function createScene(): PixelFrame {
  let time = 0;
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    fx: Math.random(),
    fy: Math.random(),
    phase: Math.random() * Math.PI * 2,
    rate: 0.6 + Math.random() * 1.6,
  }));
  const objects = Array.from({ length: 12 }, (_, i) => ({
    kind: KINDS[i % KINDS.length],
    x: -1,
    y: -1,
    vx: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 9),
    vy: 3 + Math.random() * 6,
    size: i % 5 === 0 ? 2 : 1,
  }));

  return (ctx, width, height, dt) => {
    time += dt;
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#cfe8ff";
    for (const star of stars) {
      ctx.globalAlpha = Math.ceil((Math.sin(time * star.rate + star.phase) + 1) * 2) / 4;
      ctx.fillRect(Math.floor(star.fx * width), Math.floor(star.fy * height), 1, 1);
    }
    ctx.globalAlpha = 1;

    const spanX = width + 60;
    const spanY = height + 60;
    for (const item of objects) {
      if (item.x < 0) {
        item.x = Math.random() * spanX;
        item.y = Math.random() * spanY;
      }
      const falling = item.kind === "whale" || item.kind === "petunias";
      item.x = (item.x + item.vx * dt + spanX) % spanX;
      item.y = (item.y + (falling ? item.vy * 2.5 : item.vy) * dt) % spanY;
      const x = Math.round(item.x) - 30;
      const y = Math.round(item.y) - 30;
      if (item.kind === "towel") drawSprite(ctx, TOWEL, x, y, TOWEL_PALETTE, item.size);
      if (item.kind === "whale") drawSprite(ctx, WHALE, x, y, WHALE_PALETTE, item.size);
      if (item.kind === "petunias")
        drawSprite(ctx, PETUNIAS, x, y, PETUNIAS_PALETTE, item.size);
      if (item.kind === "answer") drawText(ctx, "42", x, y, "#5cc8ff", item.size + 1);
    }
  };
}

export default function Galaxy() {
  const ref = usePixelCanvas(createScene);
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
