// node --experimental-strip-types --test lib/decrypt.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { scrambleFrame } from "./decrypt.ts";

const first = () => 0;

test("no início embaralha todas as letras e números", () => {
  assert.equal(scrambleFrame("abc 123", 0, "X", first), "XXX XXX");
});

test("no fim devolve o texto original", () => {
  assert.equal(scrambleFrame("Olá, mundo 42!", 1, "X", first), "Olá, mundo 42!");
});

test("resolve da esquerda para a direita", () => {
  assert.equal(scrambleFrame("abcd", 0.5, "X", first), "abXX");
});

test("mantém espaços, pontuação e símbolos no lugar", () => {
  assert.equal(scrambleFrame("[ Ø1 ] a · b → c", 0, "X", first), "[ XX ] X · X → X");
});

test("mantém o comprimento, inclusive com acentos", () => {
  const text = "manutenção";
  assert.equal(scrambleFrame(text, 0.3, "X").length, text.length);
});
