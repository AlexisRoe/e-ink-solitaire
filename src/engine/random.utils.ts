/** Returns a random integer in [0, limit). */
export type RandomInt = (limit: number) => number;

/** Number of different values of a random 32-bit word. */
const UINT32_RANGE = 2 ** 32;

/**
 * Uniform random integer in [0, limit) from the browser's cryptographic generator.
 * Values that would favour small results are drawn again.
 */
export const cryptoRandomInt: RandomInt = (limit) => {
  const fairRange = UINT32_RANGE - (UINT32_RANGE % limit);
  const word = new Uint32Array(1);
  let value: number;

  do {
    crypto.getRandomValues(word);
    value = word[0] ?? 0;
  } while (value >= fairRange);

  return value % limit;
};

/** Shuffled copy of `items` (Fisher–Yates). */
export function shuffle<T>(items: readonly T[], randomInt: RandomInt = cryptoRandomInt): T[] {
  const shuffled = [...items];

  for (let last = shuffled.length - 1; last > 0; last--) {
    const pick = randomInt(last + 1);
    [shuffled[last], shuffled[pick]] = [shuffled[pick] as T, shuffled[last] as T];
  }

  return shuffled;
}
