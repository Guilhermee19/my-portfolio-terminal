import type { Line } from "./commands";

export type HolidayId = "halloween" | "natal" | "anonovo";

export type Holiday = {
  grn: string;
  bg: string;
  bg2: string;
  /** Período da pista no terminal, em MMDD. `from > to` atravessa a virada do ano. */
  from: number;
  to: number;
  hint: string;
  on: Line[];
  off: Line[];
};

export const HOLIDAYS: Record<HolidayId, Holiday> = {
  halloween: {
    grn: "#ff7a1a",
    bg: "#0a0510",
    bg2: "#110818",
    from: 1024,
    to: 1102,
    hint: "tem algo voando no data center... tente `halloween`",
    on: [
      { t: "a lua subiu. os morcegos acordaram no data center.", k: "hi" },
      { t: "`halloween` de novo para espantar.", k: "dim" },
    ],
    off: [{ t: "morcegos de volta à caverna. o sol nasceu.", k: "ok" }],
  },
  natal: {
    grn: "#ff4d5e",
    bg: "#0a0708",
    bg2: "#120c0e",
    from: 1201,
    to: 1226,
    hint: "algo está caindo lá fora... tente `natal`",
    on: [
      { t: "ho ho ho. começou a nevar no servidor.", k: "hi" },
      { t: "`natal` de novo para derreter tudo.", k: "dim" },
    ],
    off: [{ t: "a neve derreteu. o deploy continua congelado.", k: "ok" }],
  },
  anonovo: {
    grn: "#ffd54a",
    bg: "#050914",
    bg2: "#0a1020",
    from: 1227,
    to: 102,
    hint: "falta pouco para a contagem regressiva... tente `anonovo`",
    on: [
      { t: "3... 2... 1... feliz ano novo, e que o CI fique verde.", k: "hi" },
      { t: "`anonovo` de novo para encerrar a festa.", k: "dim" },
    ],
    off: [{ t: "fim da festa. as metas ficam para fevereiro.", k: "ok" }],
  },
};

/** Map, e não objeto: `constructor` digitado no terminal não pode casar com o protótipo. */
export const HOLIDAY_ALIASES = new Map<string, HolidayId>([
  ["halloween", "halloween"],
  ["abobora", "halloween"],
  ["natal", "natal"],
  ["xmas", "natal"],
  ["christmas", "natal"],
  ["neve", "natal"],
  ["anonovo", "anonovo"],
  ["ano novo", "anonovo"],
  ["reveillon", "anonovo"],
  ["fogos", "anonovo"],
]);

/** Feriado em época na data local do visitante. Só decide a pista, nunca o visual. */
export function holidayFor(date: Date): HolidayId | null {
  const today = (date.getMonth() + 1) * 100 + date.getDate();
  for (const id of Object.keys(HOLIDAYS) as HolidayId[]) {
    const { from, to } = HOLIDAYS[id];
    const inSeason =
      from <= to ? today >= from && today <= to : today >= from || today <= to;
    if (inSeason) return id;
  }
  return null;
}
