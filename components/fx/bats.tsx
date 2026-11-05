"use client";

import { usePixelCanvas, type PixelFrame } from "./use-pixel-canvas";

const WINGS_UP = [
  "#.........#",
  "##.......##",
  "###.#.#.###",
  ".#########.",
  "...#####...",
  "....###....",
];
const WINGS_DOWN = [
  "....#.#....",
  "...#####...",
  ".#########.",
  "###.###.###",
  "##...#...##",
  "#.........#",
];
const SPRITE_WIDTH = WINGS_UP[0].length;
const COLORS = ["#9b5cff", "#7c3aed", "#c2570f"];
const COUNT = 11;

function createScene(): PixelFrame {
  let time = 0;
  const bats = Array.from({ length: COUNT }, (_, i) => ({
    fx: Math.random(),
    fy: 0.08 + Math.random() * 0.8,
    speed: 14 + Math.random() * 26,
    dir: Math.random() < 0.5 ? -1 : 1,
    wave: 4 + Math.random() * 12,
    rate: 0.8 + Math.random() * 1.2,
    phase: Math.random() * Math.PI * 2,
    flap: 5 + Math.random() * 4,
    size: i % 4 === 0 ? 2 : 1,
    color: COLORS[i % COLORS.length],
    x: -1,
  }));

  return (ctx, width, height, dt) => {
    time += dt;
    ctx.clearRect(0, 0, width, height);
    const span = width + SPRITE_WIDTH * 4;
    for (const bat of bats) {
      if (bat.x < 0) bat.x = bat.fx * span;
      bat.x = (bat.x + bat.dir * bat.speed * dt + span) % span;
      const x = Math.round(bat.x) - SPRITE_WIDTH * 2;
      const y = Math.round(
        bat.fy * height + Math.sin(time * bat.rate + bat.phase) * bat.wave,
      );
      const rows = Math.sin(time * bat.flap + bat.phase) > 0 ? WINGS_UP : WINGS_DOWN;
      ctx.fillStyle = bat.color;
      rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === "#")
            ctx.fillRect(x + rx * bat.size, y + ry * bat.size, bat.size, bat.size);
        }
      });
    }
  };
}

export default function Bats() {
  const ref = usePixelCanvas(createScene);
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
