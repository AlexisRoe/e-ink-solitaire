import { ACE, KING, SUIT_COUNT } from "./cards.constants";
import type { Card } from "./cards.utils";
import { isRed, makeCard, rankOf, suitOf } from "./cards.utils";
import type { MoveAction, Pile, PileId, TableState } from "./table.types";

/** A pile without cards. */
const EMPTY_PILE: Pile = { cards: [], down: 0 };

/** The pile `id`; empty when the table has no such pile. */
export function pileOf(table: TableState, id: PileId): Pile {
  return table.piles[id] ?? EMPTY_PILE;
}

/** The cards of pile `id`, bottom card first. */
export function cardsOf(table: TableState, id: PileId): readonly Card[] {
  return pileOf(table, id).cards;
}

/** The top card of pile `id`. */
export function topCard(table: TableState, id: PileId): Card | undefined {
  return cardsOf(table, id).at(-1);
}

/** Names of the tableau piles `t0` to `t(count-1)`. */
export function tableauIds(count: number): PileId[] {
  return Array.from({ length: count }, (_, index): PileId => `t${index}`);
}

/** Names of the foundation piles `f0` to `f(count-1)`. */
export function foundationIds(count: number): PileId[] {
  return Array.from({ length: count }, (_, index): PileId => `f${index}`);
}

/** Names of the free cells `c0` to `c(count-1)`. */
export function cellIds(count: number): PileId[] {
  return Array.from({ length: count }, (_, index): PileId => `c${index}`);
}

/** True for a tableau pile. */
export const isTableau = (id: PileId): boolean => id.startsWith("t");

/** True for a foundation pile. */
export const isFoundation = (id: PileId): boolean => id.startsWith("f");

/** True for a free cell. */
export const isCell = (id: PileId): boolean => id.startsWith("c");

/** True for a pile that exists on this table. */
export function hasPile(table: TableState, id: PileId): boolean {
  return Object.hasOwn(table.piles, id);
}

/** Turns the top card face up if every remaining card is face down. */
function revealTop(pile: Pile): Pile {
  if (pile.cards.length === 0 || pile.down < pile.cards.length) return pile;

  return { cards: pile.cards, down: pile.cards.length - 1 };
}

/** Result of moving cards: the new table and whether a hidden card was turned up. */
interface MovedCards {
  /** Table after the move. */
  table: TableState;
  /** A face-down card became visible. */
  revealed: boolean;
}

/** Moves the top `count` cards from one pile to another and turns up a hidden card below. */
export function moveCards(table: TableState, from: PileId, count: number, to: PileId): MovedCards {
  const source = pileOf(table, from);
  const target = pileOf(table, to);
  const split = source.cards.length - count;
  const rest: Pile = { cards: source.cards.slice(0, split), down: source.down };
  const revealed = revealTop(rest);
  const moved: Pile = { cards: [...target.cards, ...source.cards.slice(split)], down: target.down };

  return {
    table: { ...table, piles: { ...table.piles, [from]: revealed, [to]: moved } },
    revealed: revealed !== rest,
  };
}

/** True when each card of `cards` fits on the one before it. */
export function isRun(
  cards: readonly Card[],
  fits: (upper: Card, lower: Card) => boolean,
): boolean {
  return cards.every((card, index) => {
    const upper = cards[index - 1];

    return upper === undefined || fits(upper, card);
  });
}

/** True when `card` is the next one on a foundation built up in suit from the ace. */
export function fitsFoundation(table: TableState, to: PileId, card: Card): boolean {
  const top = topCard(table, to);

  if (top === undefined) return rankOf(card) === ACE;

  return suitOf(top) === suitOf(card) && rankOf(card) === rankOf(top) + 1;
}

/** Highest rank on the foundations per suit; 0 for a suit that is not started. */
function foundationRanks(table: TableState): number[] {
  const ranks = new Array<number>(SUIT_COUNT).fill(0);

  for (const id of foundationIds(SUIT_COUNT)) {
    const top = topCard(table, id);

    if (top !== undefined) ranks[suitOf(top)] = rankOf(top);
  }

  return ranks;
}

/**
 * The first top card of `sources` that can go to a foundation and can never be
 * needed on the tableau again, because every lower card of the other colour is up already.
 */
export function safeFoundationMove(
  table: TableState,
  sources: readonly PileId[],
): MoveAction | null {
  const ranks = foundationRanks(table);

  for (const from of sources) {
    const card = topCard(table, from);

    if (card === undefined) continue;

    const isSafe = ranks.every(
      (rank, suit) => isRed(card) === isRed(makeCard(suit, ACE)) || rank >= rankOf(card) - 1,
    );
    const isTrivial = rankOf(card) <= ACE + 1;
    const to = foundationIds(SUIT_COUNT).find((id) => fitsFoundation(table, id, card));

    if (to && (isSafe || isTrivial)) return { type: "move", from, count: 1, to, auto: true };
  }

  return null;
}

/** True when all four suits are complete on the foundations. */
export function foundationsComplete(table: TableState): boolean {
  return foundationIds(SUIT_COUNT).every((id) => cardsOf(table, id).length === KING);
}
