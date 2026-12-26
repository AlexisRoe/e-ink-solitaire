import { CLUBS, DIAMONDS, HEARTS, KING, RANK_COUNT, SPADES } from "../cards.constants";
import { type Card, makeDeck, rankOf, suitedDown } from "../cards.utils";
import type { SpiderOptions } from "../options.types";
import type { MoveAction, Pile, PileId, Rules, TableState } from "../table.types";
import {
  cardsOf,
  foundationIds,
  hasPile,
  isRun,
  isTableau,
  moveCards,
  pileOf,
  tableauIds,
  topCard,
} from "../table.utils";

/** Number of tableau columns. */
export const SPIDER_COLUMNS = 10;

/** Number of complete runs in two decks. */
export const SPIDER_RUNS = 8;

/** Columns that start with one card more than the others. */
const LONG_COLUMNS = 4;

/** Cards in each of the long columns. */
const LONG_COLUMN_CARDS = 6;

/** Score at the start. */
const START_SCORE = 500;

/** Points for each move or dealt row. */
const MOVE_POINTS = -1;

/** Points for a complete run. */
const RUN_POINTS = 100;

/** Suits in play per number of suits. */
const SUITS: Readonly<Record<SpiderOptions["suits"], readonly number[]>> = {
  1: [SPADES],
  2: [SPADES, HEARTS],
  4: [CLUBS, DIAMONDS, HEARTS, SPADES],
};

/** Every tableau column. */
const COLUMNS = tableauIds(SPIDER_COLUMNS);

/** True when a row may be dealt from the stock. */
export function canDealRow(table: TableState, options: SpiderOptions): boolean {
  if (cardsOf(table, "stock").length === 0) return false;

  const columnSizes = COLUMNS.map((id) => cardsOf(table, id).length);
  const cardsLeft = columnSizes.reduce((sum, size) => sum + size, 0);

  // With fewer cards than columns the gaps cannot be filled, so dealing must stay possible.
  return options.dealOnEmpty || cardsLeft < SPIDER_COLUMNS || columnSizes.every((size) => size > 0);
}

/** Takes complete runs (king to ace in one suit) off the columns and scores them. */
function removeRuns(table: TableState): TableState {
  let current = table;

  for (const id of COLUMNS) {
    const { cards, down } = pileOf(current, id);
    const run = cards.slice(-RANK_COUNT);
    const first = run[0];
    const isComplete =
      cards.length - down >= RANK_COUNT &&
      first !== undefined &&
      rankOf(first) === KING &&
      isRun(run, suitedDown);
    const free = foundationIds(SPIDER_RUNS).find((run) => cardsOf(current, run).length === 0);

    if (!isComplete || !free) continue;

    current = moveCards(current, id, RANK_COUNT, free).table;
    current = { ...current, score: current.score + RUN_POINTS };
  }

  return current;
}

/** Rules of Spider as in Windows. */
export function spiderRules(options: SpiderOptions): Rules {
  const suits = SUITS[options.suits];

  const start = (deck: readonly Card[]): TableState => {
    const piles: Partial<Record<PileId, Pile>> = {};
    let next = 0;

    for (const id of foundationIds(SPIDER_RUNS)) piles[id] = { cards: [], down: 0 };

    for (const [column, id] of COLUMNS.entries()) {
      const size = column < LONG_COLUMNS ? LONG_COLUMN_CARDS : LONG_COLUMN_CARDS - 1;
      piles[id] = { cards: deck.slice(next, next + size), down: size - 1 };
      next += size;
    }

    const stock = deck.slice(next).reverse();
    piles.stock = { cards: stock, down: stock.length };

    return { piles, score: START_SCORE, moves: 0, recycles: 0 };
  };

  const canPick = (table: TableState, id: PileId, index: number): boolean => {
    const { cards, down } = pileOf(table, id);

    if (!isTableau(id) || index < down || index >= cards.length) return false;

    return isRun(cards.slice(index), suitedDown);
  };

  /** Deals one card onto every column. */
  const dealRow = (table: TableState): TableState | null => {
    if (!canDealRow(table, options)) return null;

    const piles: Partial<Record<PileId, Pile>> = { ...table.piles };
    const stock = [...cardsOf(table, "stock")];

    for (const id of COLUMNS) {
      const card = stock.pop();
      const { cards, down } = pileOf(table, id);

      if (card !== undefined) piles[id] = { cards: [...cards, card], down };
    }

    piles.stock = { cards: stock, down: stock.length };

    return removeRuns({
      ...table,
      piles,
      moves: table.moves + 1,
      score: table.score + MOVE_POINTS,
    });
  };

  const move = (table: TableState, { from, count, to }: MoveAction): TableState | null => {
    const source = cardsOf(table, from);
    const index = source.length - count;
    const card = source[index];

    if (from === to || !isTableau(to) || !hasPile(table, to) || card === undefined) return null;

    if (!canPick(table, from, index)) return null;

    const target = topCard(table, to);

    if (target !== undefined && rankOf(target) !== rankOf(card) + 1) return null;

    const moved = moveCards(table, from, count, to).table;

    return removeRuns({
      ...moved,
      moves: table.moves + 1,
      score: table.score + MOVE_POINTS,
    });
  };

  return {
    cards: makeDeck(suits, SPIDER_RUNS / suits.length),
    start,
    canPick,
    apply: (table, action) => (action.type === "stock" ? dealRow(table) : move(table, action)),
    isWon: (table) => foundationIds(SPIDER_RUNS).every((id) => cardsOf(table, id).length > 0),
    autoAction: () => null,
  };
}
