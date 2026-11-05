"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { HolidayId } from "@/lib/holidays";

// sob demanda: quem nunca acha o easter egg não baixa nenhum destes efeitos
const PixelSnow = dynamic(() => import("./pixel-snow"), { ssr: false });

const Snow = () => (
  <PixelSnow mouseInteraction={false} density={0.2} opacity={0.8} />
);

const EFFECTS: Record<HolidayId, ComponentType> = {
  halloween: dynamic(() => import("./bats"), { ssr: false }),
  natal: Snow,
  anonovo: dynamic(() => import("./fireworks"), { ssr: false }),
  pascoa: dynamic(() => import("./easter"), { ssr: false }),
  nerd: dynamic(() => import("./galaxy"), { ssr: false }),
  programador: dynamic(() => import("./programmer-day"), { ssr: false }),
  futuro: dynamic(() => import("./time-machine"), { ssr: false }),
};

/**
 * z-75: acima do conteúdo e abaixo do HUD (z-80), do CRT (z-90) e do terminal (z-95).
 * Decorativo: nunca recebe clique nem foco.
 */
export default function HolidayFx({ holiday }: { holiday: HolidayId | null }) {
  if (!holiday) return null;
  const Effect = EFFECTS[holiday];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-75">
      <Effect />
    </div>
  );
}
