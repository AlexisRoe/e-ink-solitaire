import { CLUBS, DIAMONDS, HEARTS, KING, SPADES } from "@/engine/cards.constants";
import { type Card, makeCard } from "@/engine/cards.utils";
import type { GameMode } from "@/engine/options.types";
import { FaceDownCard } from "@/features/cards/card-back.component";
import { CardFace } from "@/features/cards/card-face.component";

/** Rank of a queen. */
const QUEEN = KING - 1;

/** Rank of a jack. */
const JACK = QUEEN - 1;

/** A card in a picture; without `card` its back is shown. */
interface ArtCard {
  /** Offset from the left. */
  x: number;
  /** Offset from the top. */
  y: number;
  /** The card, or nothing for a face-down card. */
  card?: Card;
}

/** A typical position per game. */
const ART: Readonly<Record<GameMode, readonly ArtCard[]>> = {
  classic: [
    { x: 0, y: 0 },
    { x: 110, y: 0 },
    { x: 110, y: 16, card: makeCard(SPADES, KING) },
    { x: 220, y: 0, card: makeCard(HEARTS, 1) },
  ],
  spider: [
    { x: 0, y: 0, card: makeCard(SPADES, KING) },
    { x: 0, y: 38, card: makeCard(SPADES, QUEEN) },
    { x: 110, y: 0 },
    { x: 110, y: 16, card: makeCard(SPADES, 1) },
    { x: 220, y: 0 },
    { x: 220, y: 16 },
    { x: 220, y: 32, card: makeCard(HEARTS, 5) },
  ],
  freecell: [
    { x: 0, y: 0, card: makeCard(CLUBS, 1) },
    { x: 110, y: 0, card: makeCard(DIAMONDS, QUEEN) },
    { x: 110, y: 38, card: makeCard(CLUBS, JACK) },
    { x: 220, y: 0, card: makeCard(HEARTS, 7) },
  ],
};

/** Small picture of a game, drawn with the chosen card back. */
export function ModeArt({ mode }: { mode: GameMode }) {
  return (
    <svg className="art" viewBox="0 0 320 180" aria-hidden="true">
      {ART[mode].map(({ x, y, card }) => (
        <svg key={`${x},${y}`} x={x} y={y} width="100" height="140" aria-hidden="true">
          {card === undefined ? <FaceDownCard /> : <CardFace card={card} />}
        </svg>
      ))}
    </svg>
  );
}
