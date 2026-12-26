import {
  DECK_SIZE,
  DIAMONDS,
  HEARTS,
  RANK_COUNT,
  RANK_LABELS,
  RANK_NAMES,
  SUIT_NAMES,
} from "./cards.constants";

/**
 * A card as a number that is unique within a game:
 * `copy * 52 + suit * 13 + (rank - 1)`. Games with several decks use several copies.
 */
export type Card = number;

/** Builds the card of `suit` and `rank`; `copy` tells equal cards of several decks apart. */
export function makeCard(suit: number, rank: number, copy = 0): Card {
  return copy * DECK_SIZE + suit * RANK_COUNT + rank - 1;
}

/** Suit number of a card. */
export function suitOf(card: Card): number {
  return Math.floor((card % DECK_SIZE) / RANK_COUNT);
}

/** Rank of a card, 1 (ace) to 13 (king). */
export function rankOf(card: Card): number {
  return (card % RANK_COUNT) + 1;
}

/** True for hearts and diamonds. */
export function isRed(card: Card): boolean {
  const suit = suitOf(card);

  return suit === DIAMONDS || suit === HEARTS;
}

/** Rank as printed on the card, e.g. "10" or "K". */
export function rankLabel(card: Card): string {
  return RANK_LABELS[rankOf(card) - 1] ?? "";
}

/** Spoken name, e.g. "Queen of hearts". */
export function cardName(card: Card): string {
  return `${RANK_NAMES[rankOf(card) - 1]} of ${SUIT_NAMES[suitOf(card)]}`;
}

/** `copies` sets of ace to king in each of `suits`, unshuffled. */
export function makeDeck(suits: readonly number[], copies: number): Card[] {
  const deck: Card[] = [];

  for (let copy = 0; copy < copies; copy++) {
    for (const suit of suits) {
      for (let rank = 1; rank <= RANK_COUNT; rank++) deck.push(makeCard(suit, rank, copy));
    }
  }

  return deck;
}

/** True when `lower` goes on `upper` in descending order with alternating colours. */
export function alternatesDown(upper: Card, lower: Card): boolean {
  return rankOf(upper) === rankOf(lower) + 1 && isRed(upper) !== isRed(lower);
}

/** True when `lower` goes on `upper` in descending order within one suit. */
export function suitedDown(upper: Card, lower: Card): boolean {
  return rankOf(upper) === rankOf(lower) + 1 && suitOf(upper) === suitOf(lower);
}
