// node --experimental-strip-types --test lib/holidays.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { easterSunday, HOLIDAY_ALIASES, holidayFor } from "./holidays.ts";

const on = (month: number, day: number, year = 2026) =>
  holidayFor(new Date(year, month - 1, day));

test("halloween vai de 24/out a 2/nov", () => {
  assert.equal(on(10, 23), null);
  assert.equal(on(10, 24), "halloween");
  assert.equal(on(10, 31), "halloween");
  assert.equal(on(11, 2), "halloween");
  assert.equal(on(11, 3), null);
});

test("natal vai de 1 a 26/dez", () => {
  assert.equal(on(11, 30), null);
  assert.equal(on(12, 1), "natal");
  assert.equal(on(12, 26), "natal");
});

test("ano novo atravessa a virada do ano", () => {
  assert.equal(on(12, 27), "anonovo");
  assert.equal(on(12, 31), "anonovo");
  assert.equal(on(1, 1, 2027), "anonovo");
  assert.equal(on(1, 2, 2027), "anonovo");
  assert.equal(on(1, 3, 2027), null);
});

test("calcula o domingo de Páscoa de cada ano", () => {
  const sunday = (year: number) => {
    const d = easterSunday(year);
    return [d.getMonth() + 1, d.getDate()];
  };
  assert.deepEqual(sunday(2024), [3, 31]);
  assert.deepEqual(sunday(2026), [4, 5]);
  assert.deepEqual(sunday(2027), [3, 28]);
  assert.deepEqual(sunday(2028), [4, 16]);
});

test("a pista da Páscoa acompanha a data móvel, mesmo virando o mês", () => {
  assert.equal(on(3, 20, 2027), null);
  assert.equal(on(3, 21, 2027), "pascoa");
  assert.equal(on(3, 28, 2027), "pascoa");
  assert.equal(on(3, 29, 2027), null);
  assert.equal(on(3, 29, 2026), "pascoa");
  assert.equal(on(4, 5, 2026), "pascoa");
  assert.equal(on(4, 6, 2026), null);
});

test("Dia do Orgulho Nerd gira em torno de 25/mai", () => {
  assert.equal(on(5, 22), null);
  assert.equal(on(5, 25), "nerd");
  assert.equal(on(5, 27), null);
});

test("Dia do Programador cobre 13/set e o 12/set de ano bissexto", () => {
  assert.equal(on(9, 10), null);
  assert.equal(on(9, 13, 2026), "programador");
  assert.equal(on(9, 12, 2028), "programador");
  assert.equal(on(9, 15), null);
});

test("De Volta para o Futuro gira em torno de 21/out e não invade o Halloween", () => {
  assert.equal(on(10, 18), null);
  assert.equal(on(10, 21), "futuro");
  assert.equal(on(10, 23), null);
  assert.equal(on(10, 24), "halloween");
});

test("fora de época não há pista", () => {
  assert.equal(on(11, 5), null);
  assert.equal(on(7, 15), null);
});

test("os aliases levam ao feriado certo e ignoram o protótipo", () => {
  assert.equal(HOLIDAY_ALIASES.get("ano novo"), "anonovo");
  assert.equal(HOLIDAY_ALIASES.get("xmas"), "natal");
  assert.equal(HOLIDAY_ALIASES.get("abobora"), "halloween");
  assert.equal(HOLIDAY_ALIASES.get("constructor"), undefined);
});
