"use client";

import { drawSprite, usePixelCanvas, type PixelFrame } from "./use-pixel-canvas";

const EGG = [
  "..###..",
  ".#####.",
  ".#+++#.",
  "#+++++#",
  "#######",
  "#*#*#*#",
  "#######",
  ".#####.",
  "..###..",
];
const EGG_PALETTES = [
  { "#": "#ffd1e8", "+": "#ff8fc7", "*": "#ffffff" },
  { "#": "#c9a3ff", "+": "#ffe27a", "*": "#ffffff" },
  { "#": "#a6e9ff", "+": "#6fb7ff", "*": "#fff3c4" },
  { "#": "#ffe27a", "+": "#ffb35c", "*": "#c9a3ff" },
  { "#": "#b8f5c4", "+": "#6fdc8c", "*": "#ffd1e8" },
];

const BUNNY_BODY = [
  "........#.#.",
  "........#.#.",
  "........###.",
  ".......#####",
  ".#....#####+",
  "###.#######.",
  ".##########.",
  "..#########.",
];
const BUNNY_SIT = [...BUNNY_BODY, "..###..###..", "..##....##.."];
const BUNNY_JUMP = [...BUNNY_BODY, ".###...###..", "##.......##."];
const BUNNY_PALETTE = { "#": "#f4efff", "+": "#ff8fc7" };
const BUNNY_WIDTH = BUNNY_BODY[0].length;
const HOP_RATE = 5;
const HOP_HEIGHT = 12;
/** Mantém o coelho acima da barra inferior do HUD. */
const GROUND_MARGIN = 26;
const EGG_COUNT = 14;

function createScene(): PixelFrame {
  let time = 0;
  let bunnyX = -BUNNY_WIDTH;
  const eggs = Array.from({ length: EGG_COUNT }, (_, i) => ({
    fx: Math.random(),
    y: -1,
    speed: 10 + Math.random() * 16,
    sway: 2 + Math.random() * 5,
    phase: Math.random() * Math.PI * 2,
    palette: EGG_PALETTES[i % EGG_PALETTES.length],
  }));

  return (ctx, width, height, dt) => {
    time += dt;
    ctx.clearRect(0, 0, width, height);

    for (const egg of eggs) {
      if (egg.y < 0) egg.y = Math.random() * height;
      egg.y += egg.speed * dt;
      if (egg.y > height) {
        egg.y = -EGG.length;
        egg.fx = Math.random();
      }
      const x = Math.round(
        egg.fx * width + Math.sin(time + egg.phase) * egg.sway,
      );
      drawSprite(ctx, EGG, x, Math.round(egg.y), egg.palette);
    }

    bunnyX += 26 * dt;
    if (bunnyX > width + BUNNY_WIDTH * 6) bunnyX = -BUNNY_WIDTH;
    const hop = Math.abs(Math.sin(time * HOP_RATE));
    drawSprite(
      ctx,
      hop > 0.3 ? BUNNY_JUMP : BUNNY_SIT,
      Math.round(bunnyX),
      Math.round(height - GROUND_MARGIN - hop * HOP_HEIGHT),
      BUNNY_PALETTE,
    );
  };
}

export default function Easter() {
  const ref = usePixelCanvas(createScene);
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
