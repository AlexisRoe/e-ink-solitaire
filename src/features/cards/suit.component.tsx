import { CLUBS, DIAMONDS, HEARTS, SPADES } from "@/engine/cards.constants";
import { INK, PAPER } from "@/styles/theme.constants";

/** Outline per suit, drawn in a box of 100 × 100 around the origin. */
const SUIT_PATHS: Readonly<Record<number, string>> = {
  [CLUBS]:
    "M0,-50A23,23 0 0 1 19,-14A23,23 0 1 1 7,22C8,38 13,46 22,50L-22,50C-13,46 -8,38 -7,22A23,23 0 1 1 -19,-14A23,23 0 0 1 0,-50Z",
  [DIAMONDS]:
    "M0,-50C10,-30 24,-12 38,0C24,12 10,30 0,50C-10,30 -24,12 -38,0C-24,-12 -10,-30 0,-50Z",
  [HEARTS]:
    "M0,48C-14,24 -46,8 -46,-18C-46,-46 -10,-50 0,-22C10,-50 46,-46 46,-18C46,8 14,24 0,48Z",
  [SPADES]:
    "M0,-50C10,-28 47,-10 47,18C47,42 18,46 6,26C7,40 13,47 22,50L-22,50C-13,47 -7,40 -6,26C-18,46 -47,42 -47,18C-47,-10 -10,-28 0,-50Z",
};

/** Line width of an outlined suit in path units. */
const OUTLINE_WIDTH = 13;

/** Props of {@link Suit}. */
interface SuitProps {
  /** Suit number. */
  suit: number;
  /** Centre, horizontal. */
  x: number;
  /** Centre, vertical. */
  y: number;
  /** Height in units of the surrounding SVG. */
  size: number;
}

/** Suit symbol: solid for black suits, outlined for red ones, so no colour is needed. */
export function Suit({ suit, x, y, size }: SuitProps) {
  const outlined = suit === HEARTS || suit === DIAMONDS;

  return (
    <path
      d={SUIT_PATHS[suit]}
      transform={`translate(${x} ${y}) scale(${size / 100})`}
      fill={outlined ? PAPER : INK}
      stroke={INK}
      strokeWidth={outlined ? OUTLINE_WIDTH : 0}
      strokeLinejoin="round"
    />
  );
}
