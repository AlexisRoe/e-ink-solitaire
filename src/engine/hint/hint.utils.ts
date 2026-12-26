import { DECK_SIZE, RANK_COUNT } from "../cards.constants";
import { alternatesDown, type Card, rankOf, suitedDown, suitOf } from "../cards.utils";
import { rulesFor, targetsFor } from "../game.utils";
import type { GameSetup } from "../options.types";
import type { Action, PileId, Rules, TableState } from "../table.types";
import { cardsOf, isCell, isFoundation, isTableau, pileOf } from "../table.utils";

/** Most positions one search looks at, so the answer comes quickly on a slow tablet. */
export const MAX_POSITIONS = 1500;

/** Search cost of each card that covers the next foundation card (FreeCell). */
const COVER_COST = 2;

/** Search cost of each empty column that must be filled before a row can be dealt (Spider). */
const EMPTY_COLUMN_COST = 4;

/** Free cells and empty columns a FreeCell hint tries to leave, so it does not lead into a dead end. */
const ROOM_TO_KEEP = 3;

/** Result of looking for a hint. */
export type HintResult =
  /** Moves that lead to progress; the first one is the hint. */
  | { type: "plan"; plan: readonly Action[] }
  /** Every position that can be reached was checked: the game cannot be won from here. */
  | { type: "lost" }
  /** Nothing found within {@link MAX_POSITIONS}. */
  | { type: "unknown" };

/**
 * How far a game is, most important number first. A won table is better than any
 * other, and every plan ends on a better table, so following hints never goes in circles.
 */
type Progress = readonly [openCards: number, onFoundations: number, order: number];

/** A position in the search and the actions that lead to it. */
interface Node {
  /** The position. */
  table: TableState;
  /** Actions from the start of the search. */
  path: readonly Action[];
}

/** Every pile of the table. */
const pileIds = (table: TableState) => Object.keys(table.piles) as PileId[];

/** Neighbours in one suit in the columns of Spider. */
function suitedPairs(table: TableState): number {
  let pairs = 0;

  for (const id of pileIds(table).filter(isTableau)) {
    const { cards, down } = pileOf(table, id);

    for (let index = down + 1; index < cards.length; index++) {
      if (suitedDown(cards[index - 1] as Card, cards[index] as Card)) pairs++;
    }
  }

  return pairs;
}

/** Measures how far the game is. */
function progressOf(setup: GameSetup, table: TableState): Progress {
  let hidden = 0;
  let onFoundations = 0;

  for (const id of pileIds(table)) {
    if (isTableau(id)) hidden += pileOf(table, id).down;
    else if (isFoundation(id)) onFoundations += cardsOf(table, id).length;
  }

  if (setup.mode === "spider") return [-hidden, onFoundations, suitedPairs(table)];

  // Classic: cards that left the stock and the waste. FreeCell has neither.
  const inStock = cardsOf(table, "stock").length + cardsOf(table, "waste").length;

  return [-hidden, onFoundations, -inStock];
}

/** Positive when `a` is further than `b`, negative when it is behind. */
function compareProgress(a: Progress, b: Progress): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** Text that is equal for positions with the same possibilities; the order of columns does not matter. */
function positionKey(setup: GameSetup, table: TableState): string {
  const parts = pileIds(table).map((id) => {
    const { cards, down } = pileOf(table, id);
    const kind = isTableau(id) || isCell(id) || isFoundation(id) ? id.charAt(0) : id;

    return `${kind}${down}:${cards.map((card) => card % DECK_SIZE).join()}`;
  });
  const recycles = setup.mode === "classic" && setup.options.passes > 0 ? table.recycles : 0;

  return `${parts.sort().join("|")}#${recycles}`;
}

/** Every action the rules allow, without equal moves to several empty piles of a kind. */
function legalActions(rules: Rules, table: TableState): Action[] {
  const actions: Action[] = [];

  for (const from of pileIds(table)) {
    const { cards, down } = pileOf(table, from);

    for (let index = down; index < cards.length; index++) {
      if (!rules.canPick(table, from, index)) continue;

      const count = cards.length - index;
      const emptyKinds = new Set<string>();

      for (const to of targetsFor(rules, table, from, count)) {
        const isEmpty = cardsOf(table, to).length === 0;
        const isWholeColumn = index === 0 && isTableau(from) && isTableau(to);

        // Moving a whole column to an empty one changes nothing.
        if (isEmpty && (isWholeColumn || emptyKinds.has(to.charAt(0)))) continue;

        if (isEmpty) emptyKinds.add(to.charAt(0));

        actions.push({ type: "move", from, count, to });
      }
    }
  }

  if (rules.apply(table, { type: "stock" })) actions.push({ type: "stock" });

  return actions;
}

/** Fewest cards that cover a card the foundations need next (FreeCell). */
function coverOfNextCard(table: TableState): number {
  const heights = new Map<number, number>();

  for (const id of pileIds(table).filter(isFoundation)) {
    const top = cardsOf(table, id).at(-1);

    if (top !== undefined) heights.set(suitOf(top), rankOf(top));
  }

  let fewest = RANK_COUNT;

  for (const id of pileIds(table).filter(isTableau)) {
    const cards = cardsOf(table, id);

    for (const [index, card] of cards.entries()) {
      if (rankOf(card) === (heights.get(suitOf(card)) ?? 0) + 1) {
        fewest = Math.min(fewest, cards.length - 1 - index);
      }
    }
  }

  return fewest;
}

/** Neighbours in the columns of FreeCell that are not in sequence, a measure of disorder. */
function disorder(table: TableState): number {
  let breaks = 0;

  for (const id of pileIds(table).filter(isTableau)) {
    const cards = cardsOf(table, id);

    for (let index = 1; index < cards.length; index++) {
      if (!alternatesDown(cards[index - 1] as Card, cards[index] as Card)) breaks++;
    }
  }

  return breaks;
}

/** Free cells and empty columns, the room to move in FreeCell. */
function freeRoom(table: TableState): number {
  return pileIds(table).filter(
    (id) => (isCell(id) || isTableau(id)) && cardsOf(table, id).length === 0,
  ).length;
}

/** Estimated way to progress; without an estimate the search goes by distance. */
function estimate(setup: GameSetup, table: TableState, needsFilling: boolean): number {
  if (setup.mode === "classic") return 0;

  if (setup.mode === "spider") {
    const isEmpty = (id: PileId) => isTableau(id) && cardsOf(table, id).length === 0;

    return needsFilling ? pileIds(table).filter(isEmpty).length * EMPTY_COLUMN_COST : 0;
  }

  const usedCells = pileIds(table).filter((id) => isCell(id) && cardsOf(table, id).length).length;

  return coverOfNextCard(table) * COVER_COST + usedCells + disorder(table);
}

/**
 * Looks for the nearest position that `isGoal` accepts, trying promising positions first.
 * `needsFilling` prefers filled columns, for dealing a row in Spider.
 * Among several from the same position it takes the one with the most progress.
 */
function search(
  setup: GameSetup,
  start: TableState,
  isAllowed: (action: Action) => boolean,
  isGoal: (table: TableState, action: Action) => boolean,
  needsFilling = false,
): HintResult {
  const rules = rulesFor(setup);
  const seen = new Set([positionKey(setup, start)]);
  const queues: Node[][] = [[{ table: start, path: [] }]];
  /** Number of positions already taken from each queue. */
  const taken: number[] = [0];
  let cost = 0;

  while (cost < queues.length) {
    const node = queues[cost]?.[taken[cost] ?? 0];

    if (!node) {
      cost++;
      continue;
    }

    taken[cost] = (taken[cost] ?? 0) + 1;
    let best: { path: readonly Action[]; progress: Progress } | null = null;
    let nextCost = cost;

    for (const action of legalActions(rules, node.table)) {
      const after = isAllowed(action) ? rules.apply(node.table, action) : null;

      if (!after) continue;

      const path = [...node.path, action];

      if (isGoal(after, action)) {
        const progress = progressOf(setup, after);

        if (!best || compareProgress(progress, best.progress) > 0) best = { path, progress };

        continue;
      }

      const key = positionKey(setup, after);

      if (seen.has(key)) continue;

      if (seen.size >= MAX_POSITIONS) return { type: "unknown" };

      seen.add(key);
      const newCost = path.length + estimate(setup, after, needsFilling);
      const queue = queues[newCost] ?? [];
      queues[newCost] = queue;
      queue.push({ table: after, path });
      // A promising position can be cheaper than the one it comes from.
      nextCost = Math.min(nextCost, newCost);
    }

    if (best) return { type: "plan", plan: best.path };

    cost = nextCost;
  }

  return { type: "lost" };
}

/** Looks for moves that bring the game forward. */
export function findHint(setup: GameSetup, table: TableState): HintResult {
  const start = progressOf(setup, table);
  const isBetter = (after: TableState) => compareProgress(progressOf(setup, after), start) > 0;

  if (setup.mode === "classic") return search(setup, table, () => true, isBetter);

  if (setup.mode === "freecell") {
    const enoughRoom = Math.min(ROOM_TO_KEEP, freeRoom(table) + 1);
    const withRoom = search(
      setup,
      table,
      () => true,
      (after) => isBetter(after) && freeRoom(after) >= enoughRoom,
    );

    return withRoom.type === "plan" ? withRoom : search(setup, table, () => true, isBetter);
  }

  // Spider: a new row covers everything, so it is only the second choice.
  const withoutDealing = search(setup, table, (action) => action.type !== "stock", isBetter);

  if (withoutDealing.type === "plan" || cardsOf(table, "stock").length === 0) {
    return withoutDealing;
  }

  const untilDealing = search(
    setup,
    table,
    () => true,
    (_, action) => action.type === "stock",
    true,
  );

  // Lost only if both searches went through every position.
  return withoutDealing.type === "lost" || untilDealing.type === "plan"
    ? untilDealing
    : withoutDealing;
}
