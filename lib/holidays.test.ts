// node --experimental-strip-types --test lib/holidays.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLIDAY_ALIASES, holidayFor } from "./holidays.ts";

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
