import type { Line } from "./commands";

export type HolidayId =
  | "halloween"
  | "natal"
  | "anonovo"
  | "pascoa"
  | "nerd"
  | "programador"
  | "futuro";

/** Período da pista em MMDD. `from > to` atravessa a virada do ano. */
type Season = { from: number; to: number };

export type Holiday = {
  grn: string;
  bg: string;
  bg2: string;
  /** Fixo, ou calculado para o ano nas datas móveis. */
  season: Season | ((year: number) => Season);
  hint: string;
  on: Line[];
  off: Line[];
};

/** Domingo de Páscoa pelo algoritmo gregoriano anônimo (Meeus/Jones/Butcher). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const mmdd = (date: Date) => (date.getMonth() + 1) * 100 + date.getDate();

/** A semana que termina no domingo de Páscoa. */
function easterWeek(year: number): Season {
  const sunday = easterSunday(year);
  const start = new Date(year, sunday.getMonth(), sunday.getDate() - 7);
  return { from: mmdd(start), to: mmdd(sunday) };
}

export const HOLIDAYS: Record<HolidayId, Holiday> = {
  halloween: {
    grn: "#ff7a1a",
    bg: "#0a0510",
    bg2: "#110818",
    season: { from: 1024, to: 1102 },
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
    season: { from: 1201, to: 1226 },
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
    season: { from: 1227, to: 102 },
    hint: "falta pouco para a contagem regressiva... tente `anonovo`",
    on: [
      { t: "3... 2... 1... feliz ano novo, e que o CI fique verde.", k: "hi" },
      { t: "`anonovo` de novo para encerrar a festa.", k: "dim" },
    ],
    off: [{ t: "fim da festa. as metas ficam para fevereiro.", k: "ok" }],
  },
  pascoa: {
    grn: "#c9a3ff",
    bg: "#0b0812",
    bg2: "#130e1e",
    season: easterWeek,
    hint: "tem um coelho escondendo coisas no código... tente `pascoa`",
    on: [
      { t: "parabéns: você achou um easter egg. literalmente.", k: "hi" },
      { t: "o coelho passou pelo DOM e deixou ovos em produção.", k: "ok" },
      { t: "`pascoa` de novo para recolher os ovos.", k: "dim" },
    ],
    off: [{ t: "ovos recolhidos. o chocolate foi para o backlog.", k: "ok" }],
  },
  nerd: {
    grn: "#5cc8ff",
    bg: "#040818",
    bg2: "#080e24",
    season: { from: 523, to: 526 },
    hint: "não entre em pânico, mas leve sua toalha... tente `nerd`",
    on: [
      { t: "25 de maio: Dia do Orgulho Nerd e Dia da Toalha.", k: "hi" },
      { t: "a resposta continua sendo 42. a toalha continua essencial.", k: "ok" },
      { t: "cuidado com a baleia e com o vaso de petúnias.", k: "ok" },
      { t: "`nerd` de novo para sair da galáxia.", k: "dim" },
    ],
    off: [
      { t: "até mais, e obrigado pelos peixes.", k: "ok" },
    ],
  },
  programador: {
    grn: "#00ff41",
    bg: "#020a04",
    bg2: "#051208",
    // 256º dia do ano: 13/set, ou 12/set em ano bissexto. O período cobre os dois.
    season: { from: 911, to: 914 },
    hint: "100000000 em binário é uma data... tente `programador`",
    on: [
      { t: "256º dia do ano. 0x100. 100000000. feliz Dia do Programador.", k: "hi" },
      { t: '$ git commit -m "fix: agora vai"', k: "ok" },
      { t: '$ git commit -m "fix: agora vai mesmo"', k: "ok" },
      { t: '$ git commit -m "fix: funciona na minha máquina"', k: "ok" },
      { t: "`programador` de novo para voltar ao trabalho.", k: "dim" },
    ],
    off: [{ t: "feriado encerrado. a daily é às 9h.", k: "ok" }],
  },
  futuro: {
    grn: "#ff8a1f",
    bg: "#060a18",
    bg2: "#0b1224",
    season: { from: 1019, to: 1022 },
    hint: "o relógio da torre marca uma data estranha... tente `futuro`",
    on: [
      { t: "destino ..................... 21 OUT 2015", k: "hi" },
      { t: "capacitor de fluxo .......... FLUINDO", k: "ok" },
      { t: "energia ..................... 1,21 GIGAWATTS", k: "ok" },
      { t: "velocidade .................. 88 MPH", k: "ok" },
      { t: "para onde vamos, não precisamos de estradas.", k: "dim" },
      { t: "`futuro` de novo para voltar a 1985.", k: "dim" },
    ],
    off: [{ t: "de volta a 1985. os skates ainda têm rodinhas.", k: "ok" }],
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
  ["pascoa", "pascoa"],
  ["páscoa", "pascoa"],
  ["coelho", "pascoa"],
  ["nerd", "nerd"],
  ["toalha", "nerd"],
  ["panico", "nerd"],
  ["pânico", "nerd"],
  ["programador", "programador"],
  ["256", "programador"],
  ["futuro", "futuro"],
  ["outatime", "futuro"],
  ["1985", "futuro"],
]);

/** Feriado em época na data local do visitante. Só decide a pista, nunca o visual. */
export function holidayFor(date: Date): HolidayId | null {
  const today = mmdd(date);
  for (const id of Object.keys(HOLIDAYS) as HolidayId[]) {
    const { season } = HOLIDAYS[id];
    const { from, to } =
      typeof season === "function" ? season(date.getFullYear()) : season;
    const inSeason =
      from <= to ? today >= from && today <= to : today >= from || today <= to;
    if (inSeason) return id;
  }
  return null;
}
