"use client";

import { usePixelCanvas, type PixelFrame } from "./use-pixel-canvas";

const COLORS = ["#ffd54a", "#fff3c4", "#ffffff", "#ff9f43"];
const GRAVITY = 42;

type Rocket = { x: number; y: number; vy: number; top: number; color: string };
type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
};

const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

function createScene(): PixelFrame {
  let rockets: Rocket[] = [];
  let sparks: Spark[] = [];
  let wait = 0;

  const burst = (rocket: Rocket) => {
    const count = 26 + Math.floor(Math.random() * 22);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 22 + Math.random() * 34;
      const max = 0.9 + Math.random() * 0.8;
      sparks.push({
        x: rocket.x,
        y: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: max,
        max,
        color: i % 3 === 0 ? "#ffffff" : rocket.color,
      });
    }
  };

  return (ctx, width, height, dt) => {
    ctx.clearRect(0, 0, width, height);

    wait -= dt;
    if (wait <= 0) {
      wait = 0.7 + Math.random() * 1.1;
      rockets.push({
        x: width * (0.1 + Math.random() * 0.8),
        y: height,
        vy: -(height * 0.75 + Math.random() * height * 0.25),
        top: height * (0.12 + Math.random() * 0.4),
        color: pick(),
      });
    }

    rockets = rockets.filter((rocket) => {
      rocket.y += rocket.vy * dt;
      if (rocket.y <= rocket.top) {
        burst(rocket);
        return false;
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = rocket.color;
      ctx.fillRect(Math.round(rocket.x), Math.round(rocket.y), 1, 3);
      return true;
    });

    sparks = sparks.filter((spark) => {
      spark.life -= dt;
      if (spark.life <= 0) return false;
      spark.vy += GRAVITY * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      // alpha em degraus: o fade também precisa parecer pixel art
      ctx.globalAlpha = Math.ceil((spark.life / spark.max) * 4) / 4;
      ctx.fillStyle = spark.color;
      ctx.fillRect(Math.round(spark.x), Math.round(spark.y), 1, 1);
      return true;
    });
    ctx.globalAlpha = 1;
  };
}

export default function Fireworks() {
  const ref = usePixelCanvas(createScene);
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
