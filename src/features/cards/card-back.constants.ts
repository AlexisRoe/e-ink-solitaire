/** All card back patterns in display order. */
export const CARD_BACKS = ["lattice", "stripes", "dots", "waves", "diamonds", "frame"] as const;

/** One of {@link CARD_BACKS}. */
export type CardBack = (typeof CARD_BACKS)[number];

/** Display name per pattern. */
export const CARD_BACK_NAMES: Readonly<Record<CardBack, string>> = {
  lattice: "Lattice",
  stripes: "Stripes",
  dots: "Dots",
  waves: "Waves",
  diamonds: "Diamonds",
  frame: "Frame",
};
