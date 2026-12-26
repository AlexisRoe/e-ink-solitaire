/** Suits in Windows deal order; the index is the suit number. */
export const SUIT_NAMES = ["clubs", "diamonds", "hearts", "spades"] as const;

/** Suit number of clubs. */
export const CLUBS = 0;

/** Suit number of diamonds. */
export const DIAMONDS = 1;

/** Suit number of hearts. */
export const HEARTS = 2;

/** Suit number of spades. */
export const SPADES = 3;

/** Number of suits in a deck. */
export const SUIT_COUNT = 4;

/** Cards per suit, ace to king. */
export const RANK_COUNT = 13;

/** Cards in one deck. */
export const DECK_SIZE = SUIT_COUNT * RANK_COUNT;

/** Rank of an ace. */
export const ACE = 1;

/** Rank of a king. */
export const KING = 13;

/** Text on the card per rank, ace first. */
export const RANK_LABELS = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
] as const;

/** Spoken name per rank, ace first. */
export const RANK_NAMES = [
  "Ace",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "Jack",
  "Queen",
  "King",
] as const;
