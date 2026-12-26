import { DECK_SIZE, SUIT_COUNT } from "../cards.constants";
import { type Card, makeCard } from "../cards.utils";
import { cryptoRandomInt, type RandomInt } from "../random.utils";

/** Highest deal number of the original Windows game; the lowest is 1. */
export const MAX_DEAL_NUMBER = 32000;

/** The only one of these deals that is known to have no solution. */
const UNSOLVABLE_DEAL = 11982;

/** Multiplier of the Windows random generator. */
const MULTIPLIER = 214013;

/** Increment of the Windows random generator. */
const INCREMENT = 2531011;

/** The generator keeps 31 bits. */
const MODULUS = 2 ** 31;

/** The low 16 bits of the generator are dropped. */
const DROPPED_RANGE = 2 ** 16;

/** Cards of the numbered Windows deal, row by row from left to right. */
export function windowsDeal(dealNumber: number): Card[] {
  const remaining = Array.from({ length: DECK_SIZE }, (_, index) =>
    makeCard(index % SUIT_COUNT, Math.floor(index / SUIT_COUNT) + 1),
  );
  const dealt: Card[] = [];
  let seed = dealNumber;

  while (remaining.length > 0) {
    seed = (seed * MULTIPLIER + INCREMENT) % MODULUS;
    const pick = Math.floor(seed / DROPPED_RANGE) % remaining.length;
    const last = remaining.length - 1;
    dealt.push(remaining[pick] as Card);
    remaining[pick] = remaining[last] as Card;
    remaining.pop();
  }

  return dealt;
}

/** A random deal number, never the unsolvable one. */
export function randomDealNumber(randomInt: RandomInt = cryptoRandomInt): number {
  const dealNumber = randomInt(MAX_DEAL_NUMBER - 1) + 1;

  return dealNumber >= UNSOLVABLE_DEAL ? dealNumber + 1 : dealNumber;
}
