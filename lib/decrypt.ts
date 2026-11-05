/** Só letras e números embaralham: espaços, pontuação e ASCII art mantêm a forma do texto. */
const SCRAMBLABLE = /[\p{L}\p{N}]/u;

/**
 * Um quadro do efeito. `progress` vai de 0 a 1: os caracteres resolvem da
 * esquerda para a direita, e o resto vira um sorteio de `charset`.
 */
export function scrambleFrame(
  text: string,
  progress: number,
  charset: string,
  random: () => number = Math.random,
): string {
  const chars = Array.from(text);
  const resolved = Math.floor(chars.length * progress);
  return chars
    .map((ch, i) =>
      i < resolved || !SCRAMBLABLE.test(ch)
        ? ch
        : charset[Math.floor(random() * charset.length)],
    )
    .join("");
}
