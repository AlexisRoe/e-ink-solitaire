import { memo } from "react";
import { type Card, cardName } from "@/engine/cards.utils";
import type { PileId } from "@/engine/table.types";
import { FaceDownCard } from "@/features/cards/card-back.component";
import { CardFace } from "@/features/cards/card-face.component";

/** Handles a tap on a card, or on the free area of a pile (`index` null). */
export type TapHandler = (pile: PileId, index: number | null) => void;

/** Props of {@link TableCard}. Only primitives, so an unchanged card is never drawn again. */
interface TableCardProps {
  /** The card. */
  card: Card;
  /** Pile it lies on. */
  pile: PileId;
  /** Position in the pile. */
  index: number;
  /** Shows its back. */
  faceDown: boolean;
  /** Offset from the left edge of the pile. */
  x: number;
  /** Offset from the top edge of the pile. */
  y: number;
  /** Width in pixels. */
  width: number;
  /** Height in pixels. */
  height: number;
  /** Tap handler with a stable identity. */
  onTap: TapHandler;
}

/** One card on the table. Face-down cards let taps through to the pile below. */
export const TableCard = memo(function TableCard({
  card,
  pile,
  index,
  faceDown,
  x,
  y,
  width,
  height,
  onTap,
}: TableCardProps) {
  const style = { left: x, top: y, width, height };

  if (faceDown) {
    return (
      <div className="card down" style={style}>
        <FaceDownCard />
      </div>
    );
  }

  return (
    <button
      type="button"
      className="card"
      style={style}
      aria-label={cardName(card)}
      onClick={() => onTap(pile, index)}
    >
      <CardFace card={card} />
    </button>
  );
});
