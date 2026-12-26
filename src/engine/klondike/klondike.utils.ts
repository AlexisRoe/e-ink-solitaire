import { KING, SUIT_COUNT } from "../cards.constants";
import { alternatesDown, type Card, makeDeck, rankOf } from "../cards.utils";
import type { ClassicOptions } from "../options.types";
import type { MoveAction, Pile, PileId, Rules, TableState } from "../table.types";
import {
  cardsOf,
  fitsFoundation,
  foundationIds,
  foundationsComplete,
  hasPile,
  isFoundation,
  isTableau,
  moveCards,
  pileOf,
  safeFoundationMove,
  tableauIds,
  topCard,
} from "../table.utils";

/** Number of tableau columns. */
export const KLONDIKE_COLUMNS = 7;

/** Points for a card that goes to a foundation. */
const TO_FOUNDATION = 10;

/** Points for a card from the waste to the tableau. */
const WASTE_TO_TABLEAU = 5;

/** Points for turning up a hidden card. */
const REVEAL = 5;

/** Points for taking a card back from a foundation. */
const FROM_FOUNDATION = -15;

/** Points for each new pass when drawing one card. */
const RECYCLE_DRAW_ONE = -100;

/** Points for each new pass after the free ones when drawing three cards. */
const RECYCLE_DRAW_THREE = -20;

/** Passes without a penalty when drawing three cards. */
const FREE_PASSES_DRAW_THREE = 3;

/** Every pile a card can be taken from. */
const isSource = (id: PileId): boolean => id === "waste" || isTableau(id) || isFoundation(id);

/** True when the waste may be turned over once more. */
export function canRecycle(table: TableState, options: ClassicOptions): boolean {
  return options.passes === 0 || table.recycles + 1 < options.passes;
}

/** Points for moving a card between two kinds of piles. */
function movePoints({ from, to }: MoveAction): number {
  if (isFoundation(from)) return isFoundation(to) ? 0 : FROM_FOUNDATION;

  if (isFoundation(to)) return TO_FOUNDATION;

  return from === "waste" ? WASTE_TO_TABLEAU : 0;
}

/** Penalty for starting the pass after `recycles` earlier ones. */
function recyclePoints(options: ClassicOptions, recycles: number): number {
  if (options.draw === 1) return RECYCLE_DRAW_ONE;

  return recycles + 1 >= FREE_PASSES_DRAW_THREE ? RECYCLE_DRAW_THREE : 0;
}

/** Rules of Classic Solitaire (Klondike) as in Windows, without time points. */
export function klondikeRules(options: ClassicOptions): Rules {
  /** New score; never below zero, and always zero when points are switched off. */
  const addPoints = (table: TableState, points: number) =>
    options.scoring ? Math.max(0, table.score + points) : 0;

  const start = (deck: readonly Card[]): TableState => {
    const piles: Partial<Record<PileId, Pile>> = { waste: { cards: [], down: 0 } };
    let next = 0;

    for (const id of foundationIds(SUIT_COUNT)) piles[id] = { cards: [], down: 0 };

    for (const [column, id] of tableauIds(KLONDIKE_COLUMNS).entries()) {
      piles[id] = { cards: deck.slice(next, next + column + 1), down: column };
      next += column + 1;
    }

    // The first card of the rest is turned first, so it lies on top of the stock.
    const stock = deck.slice(next).reverse();
    piles.stock = { cards: stock, down: stock.length };

    return { piles, score: 0, moves: 0, recycles: 0 };
  };

  const canPick = (table: TableState, id: PileId, index: number): boolean => {
    const { cards, down } = pileOf(table, id);

    if (!isSource(id) || index < down || index >= cards.length) return false;

    return isTableau(id) || index === cards.length - 1;
  };

  /** Turns cards from the stock, or turns the waste over when the stock is empty. */
  const turnStock = (table: TableState): TableState | null => {
    const stock = cardsOf(table, "stock");
    const waste = cardsOf(table, "waste");
    const moves = table.moves + 1;

    if (stock.length > 0) {
      const count = Math.min(options.draw, stock.length);
      const rest = stock.slice(0, -count);
      const drawn = stock.slice(-count).reverse();

      return {
        ...table,
        moves,
        piles: {
          ...table.piles,
          stock: { cards: rest, down: rest.length },
          waste: { cards: [...waste, ...drawn], down: 0 },
        },
      };
    }

    if (waste.length === 0 || !canRecycle(table, options)) return null;

    return {
      moves,
      score: addPoints(table, recyclePoints(options, table.recycles)),
      recycles: table.recycles + 1,
      piles: {
        ...table.piles,
        stock: { cards: [...waste].reverse(), down: waste.length },
        waste: { cards: [], down: 0 },
      },
    };
  };

  const move = (table: TableState, action: MoveAction): TableState | null => {
    const { from, count, to } = action;
    const source = cardsOf(table, from);
    const index = source.length - count;
    const card = source[index];

    if (from === to || !hasPile(table, to) || card === undefined) return null;

    if (!canPick(table, from, index)) return null;

    if (isFoundation(to)) {
      if (count !== 1 || !fitsFoundation(table, to, card)) return null;
    } else if (isTableau(to)) {
      const target = topCard(table, to);
      const fits = target === undefined ? rankOf(card) === KING : alternatesDown(target, card);

      if (!fits) return null;
    } else {
      return null;
    }

    const moved = moveCards(table, from, count, to);
    const points = movePoints(action) + (moved.revealed ? REVEAL : 0);

    return {
      ...moved.table,
      score: addPoints(table, points),
      moves: table.moves + (action.auto ? 0 : 1),
    };
  };

  return {
    cards: makeDeck([0, 1, 2, 3], 1),
    start,
    canPick,
    apply: (table, action) => (action.type === "stock" ? turnStock(table) : move(table, action)),
    isWon: foundationsComplete,
    autoAction: (table) => safeFoundationMove(table, tableauIds(KLONDIKE_COLUMNS)),
  };
}
