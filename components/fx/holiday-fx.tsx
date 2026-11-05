"use client";

import dynamic from "next/dynamic";
import type { HolidayId } from "@/lib/holidays";

// sob demanda: quem nunca acha o easter egg não baixa nenhum destes efeitos
const PixelSnow = dynamic(() => import("./pixel-snow"), { ssr: false });
const Bats = dynamic(() => import("./bats"), { ssr: false });
const Fireworks = dynamic(() => import("./fireworks"), { ssr: false });

/**
 * z-75: acima do conteúdo e abaixo do HUD (z-80), do CRT (z-90) e do terminal (z-95).
 * Decorativo: nunca recebe clique nem foco.
 */
export default function HolidayFx({ holiday }: { holiday: HolidayId | null }) {
  if (!holiday) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-75">
      {holiday === "halloween" && <Bats />}
      {holiday === "natal" && (
        <PixelSnow mouseInteraction={false} density={0.2} opacity={0.8} />
      )}
      {holiday === "anonovo" && <Fireworks />}
    </div>
  );
}
