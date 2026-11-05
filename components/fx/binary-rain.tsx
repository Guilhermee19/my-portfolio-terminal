"use client";

import { drawText, usePixelCanvas, type PixelFrame } from "./use-pixel-canvas";

/** 256 em binário: o dia do ano que dá nome à data. */
const DAY_256 = "100000000";
const COLUMN_WIDTH = 12;
const ROW_HEIGHT = 7;
const TRAIL = 9;
const FRESH = "#b6ffc9";
const COLOR = "#00ff41";

type Stream = {
  y: number;
  speed: number;
  wait: number;
  bits: string;
};

const randomBits = () =>
  Array.from({ length: TRAIL }, () => (Math.random() < 0.5 ? "0" : "1")).join("");

const newStream = (): Stream => ({
  y: 0,
  speed: 14 + Math.random() * 22,
  wait: Math.random() * 7,
  bits: Math.random() < 0.3 ? DAY_256 : randomBits(),
});

function createScene(): PixelFrame {
  let streams: Stream[] = [];

  return (ctx, width, height, dt) => {
    ctx.clearRect(0, 0, width, height);

    const columns = Math.ceil(width / COLUMN_WIDTH);
    while (streams.length < columns) streams.push(newStream());
    streams = streams.slice(0, columns);

    streams.forEach((stream, column) => {
      if (stream.wait > 0) {
        stream.wait -= dt;
        return;
      }
      stream.y += stream.speed * dt;
      if (stream.y - TRAIL * ROW_HEIGHT > height) {
        streams[column] = newStream();
        return;
      }
      // a cabeça é o primeiro bit: o número se lê de baixo para cima conforme cai
      for (let i = 0; i < TRAIL; i++) {
        const y = Math.floor(stream.y / ROW_HEIGHT - i) * ROW_HEIGHT;
        ctx.globalAlpha = Math.ceil((1 - i / TRAIL) * 4) / 4;
        drawText(ctx, stream.bits[i], column * COLUMN_WIDTH, y, i === 0 ? FRESH : COLOR);
      }
    });
    ctx.globalAlpha = 1;
  };
}

export default function BinaryRain() {
  const ref = usePixelCanvas(createScene);
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full opacity-60 [image-rendering:pixelated]"
    />
  );
}
