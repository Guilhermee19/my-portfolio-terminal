"use client";

import { useEffect, useRef } from "react";

export type PixelFrame = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dt: number,
) => void;

/** Desenha um sprite em texto: cada caractere busca a cor no palette; o resto é vazio. */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  x: number,
  y: number,
  palette: Record<string, string>,
  size = 1,
) {
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      const color = palette[row[rx]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + rx * size, y + ry * size, size, size);
    }
  });
}

/** Fonte 3x5 só com os caracteres que os efeitos escrevem. */
export const GLYPHS: Record<string, readonly string[]> = {
  "0": ["###", "#.#", "#.#", "#.#", "###"],
  "1": [".#.", "##.", ".#.", ".#.", "###"],
  "2": ["###", "..#", "###", "#..", "###"],
  "4": ["#.#", "#.#", "###", "..#", "..#"],
  "3": ["###", "..#", "###", "..#", "###"],
  "5": ["###", "#..", "###", "..#", "###"],
  "6": ["###", "#..", "###", "#.#", "###"],
  "7": ["###", "..#", "..#", "..#", "..#"],
  "8": ["###", "#.#", "###", "#.#", "###"],
  "9": ["###", "#.#", "###", "..#", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"],
  P: ["###", "#.#", "###", "#..", "#.."],
  H: ["#.#", "#.#", "###", "#.#", "#.#"],
};

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size = 1,
) {
  [...text].forEach((ch, i) => {
    const glyph = GLYPHS[ch];
    if (glyph) drawSprite(ctx, glyph, x + i * 4 * size, y, { "#": color }, size);
  });
}

/** Passos simulados antes do quadro único de quem pediu menos movimento. */
const STILL_STEPS = 90;

/**
 * Canvas de baixa resolução ampliado com `image-rendering: pixelated`.
 * O requestAnimationFrame já para sozinho com a aba oculta.
 */
export function usePixelCanvas(createScene: () => PixelFrame, scale = 3) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;

    const frame = createScene();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const drawStill = () => {
      for (let i = 0; i < STILL_STEPS; i++) frame(ctx, c.width, c.height, 1 / 30);
    };
    const resize = () => {
      c.width = Math.max(1, Math.ceil(c.clientWidth / scale));
      c.height = Math.max(1, Math.ceil(c.clientHeight / scale));
      if (reduce) drawStill();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    if (reduce) return () => ro.disconnect();

    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      // limita o dt: voltar de uma aba oculta não pode teleportar a cena
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      frame(ctx, c.width, c.height, dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [createScene, scale]);

  return ref;
}
