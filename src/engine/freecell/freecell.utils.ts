import { SUIT_COUNT } from "../cards.constants";
import { alternatesDown, type Card, makeDeck } from "../cards.utils";
import type { FreecellOptions } from "../options.types";
import type { MoveAction, Pile, PileId, Rules, TableState } from "../table.types";
import {
  cardsOf,
  cellIds,
  fitsFoundation,
  foundationIds,
  foundationsComplete,
  hasPile,
  isCell,
  isFoundation,
  isRun,
  isTableau,
  moveCards,
  safeFoundationMove,
  tableauIds,
  topCard,
} from "../table.utils";

/** Number of tableau columns. */
export const FREECELL_COLUMNS = 8;

/** Every tableau column. */
const COLUMNS = tableauIds(FREECELL_COLUMNS);

/** Counts the empty piles among `ids`. */
function countEmpty(table: TableState, ids: readonly PileId[]): number {
  return ids.filter((id) => cardsOf(table, id).length === 0).length;
}

/**
 * Most cards that can move to `to` at once: as many as could be moved one by one
 * through the free cells and the other empty columns.
 */
export function maxGroup(table: TableState, options: FreecellOptions, to: PileId): number {
  const otherColumns = COLUMNS.filter((id) => id !== to);

  return (countEmpty(table, cellIds(options.cells)) + 1) * 2 ** countEmpty(table, otherColumns);
}

/** Rules of FreeCell as in Windows; the game has no score. */
export function freecellRules(options: FreecellOptions): Rules {
  const cells = cellIds(options.cells);

  const start = (deck: readonly Card[]): TableState => {
    const piles: Partial<Record<PileId, Pile>> = {};

    for (const id of [...cells, ...foundationIds(SUIT_COUNT)]) piles[id] = { cards: [], down: 0 };

    for (const [column, id] of COLUMNS.entries()) {
      piles[id] = { cards: deck.filter((_, i) => i % FREECELL_COLUMNS === column), down: 0 };
    }

    return { piles, score: 0, moves: 0, recycles: 0 };
  };

  const canPick = (table: TableState, id: PileId, index: number): boolean => {
    const cards = cardsOf(table, id);

    if (index < 0 || index >= cards.length || isFoundation(id)) return false;

    return isRun(cards.slice(index), alternatesDown);
  };

  /** True when `count` cards starting with `card` may be put on `to`. */
  const accepts = (table: TableState, to: PileId, card: Card, count: number): boolean => {
    const target = topCard(table, to);

    if (isFoundation(to)) return count === 1 && fitsFoundation(table, to, card);

    if (isCell(to)) return count === 1 && target === undefined;

    const fits = target === undefined || alternatesDown(target, card);

    return isTableau(to) && fits && count <= maxGroup(table, options, to);
  };

  const move = (table: TableState, action: MoveAction): TableState | null => {
    const { from, count, to } = action;
    const source = cardsOf(table, from);
    const index = source.length - count;
    const card = source[index];

    if (from === to || !hasPile(table, to) || card === undefined) return null;

    if (!canPick(table, from, index) || !accepts(table, to, card, count)) return null;

    return {
      ...moveCards(table, from, count, to).table,
      moves: table.moves + (action.auto ? 0 : 1),
    };
  };

  return {
    cards: makeDeck([0, 1, 2, 3], 1),
    start,
    canPick,
    apply: (table, action) => (action.type === "move" ? move(table, action) : null),
    isWon: foundationsComplete,
    autoAction: (table) => safeFoundationMove(table, [...COLUMNS, ...cells]),
  };
}
