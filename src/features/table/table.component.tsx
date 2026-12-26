import { useMemo } from "react";
import { rulesFor, targetsFor } from "@/engine/game.utils";
import { canRecycle } from "@/engine/klondike/klondike.utils";
import type { GameSetup } from "@/engine/options.types";
import { SPIDER_COLUMNS } from "@/engine/spider/spider.utils";
import type { PileId, TableState } from "@/engine/table.types";
import { cardsOf, isFoundation, pileOf } from "@/engine/table.utils";
import { type Selection, selectedIndex } from "@/stores/game.store";
import type { TapHandler } from "./card.component";
import { PileView } from "./pile.component";
import { tableLayout } from "./table-layout.utils";
import { useTableSize } from "./table-size.hook";

/** Props of {@link Table}. */
interface TableProps {
  /** Game mode and options. */
  setup: GameSetup;
  /** Everything on the table. */
  table: TableState;
  /** Picked up cards, or null. */
  selection: Selection | null;
  /** Cards the hint points at, or null. */
  hint: Selection | null;
  /** Outline the piles the picked up cards can go to. */
  showTargets: boolean;
  /** Tap handler with a stable identity. */
  onTap: TapHandler;
}

/** No outlined piles. */
const NO_TARGETS: readonly PileId[] = [];

/** Cards or rows left in the stock, or what a tap on the empty stock does. */
function stockNote(setup: GameSetup, table: TableState): string {
  const left = cardsOf(table, "stock").length;

  if (setup.mode === "spider") return left ? String(left / SPIDER_COLUMNS) : "";

  if (left) return String(left);

  return setup.mode === "classic" && canRecycle(table, setup.options) ? "↻" : "✕";
}

/** Text on a pile: what is left in the stock, or the card an empty foundation starts with. */
function pileNote(setup: GameSetup, table: TableState, id: PileId): string {
  if (id === "stock") return stockNote(setup, table);

  return isFoundation(id) && setup.mode !== "spider" ? "A" : "";
}

/** The card table, fitted to the space it gets. */
export function Table({ setup, table, selection, hint, showTargets, onTap }: TableProps) {
  const { ref, size } = useTableSize();
  const layout = useMemo(
    () => tableLayout(setup, size.width, size.height),
    [setup, size.width, size.height],
  );
  const targets = useMemo(
    () =>
      selection && showTargets
        ? targetsFor(rulesFor(setup), table, selection.pile, selection.count)
        : NO_TARGETS,
    [setup, table, selection, showTargets],
  );

  return (
    <div className="table" ref={ref}>
      {layout.places.map((place) => (
        <PileView
          key={place.id}
          place={place}
          pile={pileOf(table, place.id)}
          layout={layout}
          openWaste={setup.mode === "classic" ? setup.options.draw : 1}
          selectedIndex={selectedIndex(table, selection, place.id)}
          hintCount={hint?.pile === place.id ? hint.count : 0}
          isTarget={targets.includes(place.id)}
          note={pileNote(setup, table, place.id)}
          onTap={onTap}
        />
      ))}
    </div>
  );
}
