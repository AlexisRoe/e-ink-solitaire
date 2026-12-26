import type { Pile, PileId } from "@/engine/table.types";
import { isTableau } from "@/engine/table.utils";
import { TableCard, type TapHandler } from "./card.component";
import { pileLabel, pileName } from "./pile-label.utils";
import { type PilePlace, placeCards, type TableLayout } from "./table-layout.utils";

/** Props of {@link PileView}. */
interface PileViewProps {
  /** Name and position. */
  place: PilePlace;
  /** Cards on the pile. */
  pile: Pile;
  /** Sizes of the table. */
  layout: TableLayout;
  /** How many waste cards are open side by side. */
  openWaste: number;
  /** Position of the lowest picked up card, or null. */
  selectedIndex: number | null;
  /** Number of cards from the top the hint points at, or 0. */
  hintCount: number;
  /** The picked up cards can go here. */
  isTarget: boolean;
  /** Text on the empty place, or on the stock. */
  note: string;
  /** Tap handler with a stable identity. */
  onTap: TapHandler;
}

/** Height of the area that takes taps for a pile. */
function tapHeight(id: PileId, layout: TableLayout): number {
  return isTableau(id) ? layout.columnHeight : layout.cardHeight;
}

/** One pile: its place, the cards, and the frames around picked up cards or a target. */
export function PileView({
  place,
  pile,
  layout,
  openWaste,
  selectedIndex,
  hintCount,
  isTarget,
  note,
  onTap,
}: PileViewProps) {
  const { id, x, y } = place;
  const { cardWidth: width, cardHeight: height } = layout;
  const placed = placeCards(id, pile, layout, openWaste);
  const top = placed.at(-1);
  // An empty stock can be hinted at too: tapping it turns the waste over.
  const firstHinted = placed.find((card) => card.index === pile.cards.length - hintCount) ?? {
    x: 0,
    y: 0,
  };
  const firstSelected = placed.find((card) => card.index === selectedIndex);

  return (
    <section
      className="pile"
      aria-label={pileName(id)}
      data-pile={id}
      style={{ left: x, top: y, width }}
    >
      <button
        type="button"
        className="place"
        style={{ width, height: tapHeight(id, layout) }}
        aria-label={pileLabel(id, pile)}
        onClick={() => onTap(id, null)}
      >
        {pile.cards.length === 0 && (
          <span className="outline" style={{ width, height }}>
            {note}
          </span>
        )}
      </button>
      {placed.map(({ index, x: cardX, y: cardY }) => {
        const card = pile.cards[index] ?? 0;

        return (
          <TableCard
            key={card}
            card={card}
            pile={id}
            index={index}
            faceDown={index < pile.down}
            x={cardX}
            y={cardY}
            width={width}
            height={height}
            onTap={onTap}
          />
        );
      })}
      {id === "stock" && pile.cards.length > 0 && <span className="count">{note}</span>}
      {firstSelected && top && (
        <span
          className="mark selected"
          style={{
            left: firstSelected.x,
            top: firstSelected.y,
            width,
            height: top.y - firstSelected.y + height,
          }}
        />
      )}
      {hintCount > 0 && (
        <span
          className="mark hint"
          style={{
            left: firstHinted.x,
            top: firstHinted.y,
            width,
            height: (top?.y ?? 0) - firstHinted.y + height,
          }}
        />
      )}
      {isTarget && (
        <span
          className="mark target"
          style={{ left: top?.x ?? 0, top: top?.y ?? 0, width, height }}
        />
      )}
    </section>
  );
}
