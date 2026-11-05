"use client";

import {
  drawSprite,
  drawText,
  usePixelCanvas,
  type PixelFrame,
} from "./use-pixel-canvas";

const CAR_RIGHT = [
  "......########..........",
  "....###++++++###........",
  "..###++++++++++#####....",
  ".#####################..",
  "=#######################",
  "#####@@@########@@@#####",
  "....@@@@@......@@@@@....",
];
const CAR_LEFT = CAR_RIGHT.map((row) => [...row].reverse().join(""));
const CAR_PALETTE = {
  "#": "#c9d1d9",
  "+": "#4cc9f0",
  "@": "#5a6472",
  "=": "#ff3b30",
};
const CAR_WIDTH = CAR_RIGHT[0].length;
const CAR_HEIGHT = CAR_RIGHT.length;
const FIRE = ["#ffffff", "#ffe27a", "#ff8a1f", "#ff4d1f"];
const TOP_SPEED = 88;
const SCALE = 3;
/** Altura dos rastros acima da pista: os dois saem da traseira do carro. */
const TRAIL_LANES = [1, 4];
/** O rastro entra um pouco embaixo do carro, para nunca aparecer solto. */
const TRAIL_UNDERLAP = 6;
const RUN_SECONDS = 3;
const BURN_SECONDS = 2;
const FLASH_SECONDS = 0.25;
/** Fora desta faixa (em px da tela), a pista ficaria embaixo das barras do HUD. */
const VISIBLE_TOP = 70;
const VISIBLE_BOTTOM_MARGIN = 50;

type Anchor = { el: Element; edge: "top" | "bottom" };
type Run = {
  rising: boolean;
  dir: 1 | -1;
  anchor: Anchor | null;
  startX: number;
  distance: number;
  climb: number;
  time: number;
};

const roadOf = (anchor: Anchor) =>
  anchor.el.getBoundingClientRect()[anchor.edge];

const isOnScreen = (anchor: Anchor) => {
  const y = roadOf(anchor);
  return y > VISIBLE_TOP && y < window.innerHeight - VISIBLE_BOTTOM_MARGIN;
};

/** A linha do título de uma seção visível; sem nenhum à vista, o topo de um card. */
function pickAnchor(): Anchor | null {
  const heads: Anchor[] = [...document.querySelectorAll("main section h2")].map(
    (h2) => ({ el: h2.parentElement ?? h2, edge: "bottom" }),
  );
  const cards: Anchor[] = [...document.querySelectorAll("main .brk")].map(
    (el) => ({ el, edge: "top" }),
  );
  const visibleHeads = heads.filter(isOnScreen);
  const options = visibleHeads.length ? visibleHeads : cards.filter(isOnScreen);
  return options[Math.floor(Math.random() * options.length)] ?? null;
}

function createRun(rising: boolean, width: number, height: number): Run {
  const dir = Math.random() < 0.5 ? 1 : -1;
  const anchor = pickAnchor();
  const road = anchor ? roadOf(anchor) / SCALE : height * 0.7;
  if (rising) {
    return {
      rising,
      dir,
      anchor,
      startX: dir > 0 ? -CAR_WIDTH : width,
      distance: width + CAR_WIDTH,
      climb: Math.min(road, height * 0.35),
      time: 0,
    };
  }
  // surge do nada em um ponto da tela e acelera até sair pelo lado da direção
  const spot = 0.1 + Math.random() * 0.4;
  const startX = dir > 0 ? width * spot : width * (1 - spot) - CAR_WIDTH;
  return {
    rising,
    dir,
    anchor,
    startX,
    distance: dir > 0 ? width - startX : startX + CAR_WIDTH,
    climb: 0,
    time: 0,
  };
}

function createScene(): PixelFrame {
  let run: Run | null = null;
  let nextRising = false;
  let wait = 0;
  let burning = 0;
  let fallbackRoad = 0;

  return (ctx, width, height, dt) => {
    ctx.clearRect(0, 0, width, height);

    if (!run) {
      wait -= dt;
      if (wait > 0) return;
      run = createRun(nextRising, width, height);
      nextRising = !nextRising;
      burning = 0;
      fallbackRoad = height * 0.7;
    }

    run.time += dt;
    const progress = Math.min(1, run.time / RUN_SECONDS);
    // quem surge do nada sai do zero; quem entra subindo já vem nas 88 mph
    const traveled = run.rising ? progress : progress * progress;
    const offset = run.distance * traveled;
    const road = run.anchor ? roadOf(run.anchor) / SCALE : fallbackRoad;
    const carX = Math.round(run.startX + run.dir * offset);
    const carRoad = Math.round(road - run.climb * traveled);
    const rearX = run.startX + (run.dir > 0 ? 0 : CAR_WIDTH);

    if (progress >= 1) burning += dt;
    ctx.globalAlpha = Math.max(0, 1 - burning / BURN_SECONDS);
    const trailEnd = Math.min(run.distance, offset + TRAIL_UNDERLAP);
    for (let along = 0; along < trailEnd; along += 2) {
      const x = Math.round(rearX + run.dir * along);
      const y = road - run.climb * (along / run.distance);
      for (const lane of TRAIL_LANES) {
        const flame = Math.floor(Math.random() * 2);
        ctx.fillStyle = FIRE[Math.floor(Math.random() * FIRE.length)];
        ctx.fillRect(x, Math.round(y) - lane - flame, 2, flame + 1);
      }
    }
    ctx.globalAlpha = 1;

    if (progress < 1) {
      drawSprite(
        ctx,
        run.dir > 0 ? CAR_RIGHT : CAR_LEFT,
        carX,
        carRoad - CAR_HEIGHT,
        CAR_PALETTE,
      );
      const speed = run.rising ? TOP_SPEED : Math.floor(traveled * TOP_SPEED);
      const label = `${String(speed).padStart(2, "0")} MPH`;
      const labelX =
        run.dir > 0 ? carX + CAR_WIDTH + 4 : carX - 4 - label.length * 4;
      drawText(ctx, label, labelX, carRoad - 7, "#ff8a1f");
    }

    // o clarão de chegar do nada: fraco e breve, nunca um pisca-pisca
    if (!run.rising && run.time < FLASH_SECONDS) {
      ctx.globalAlpha = 0.08 * (1 - run.time / FLASH_SECONDS);
      ctx.fillStyle = "#bfe7ff";
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    if (burning >= BURN_SECONDS) {
      run = null;
      wait = 1 + Math.random() * 2.5;
    }
  };
}

export default function TimeMachine() {
  const ref = usePixelCanvas(createScene, SCALE);
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
