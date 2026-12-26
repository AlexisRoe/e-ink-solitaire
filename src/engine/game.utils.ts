import type { Card } from "./cards.utils";
import { freecellRules } from "./freecell/freecell.utils";
import { klondikeRules } from "./klondike/klondike.utils";
import type { GameSetup } from "./options.types";
import { spiderRules } from "./spider/spider.utils";
import type { Action, PileId, Rules, TableState } from "./table.types";
import { cardsOf, foundationIds, isFoundation, isTableau } from "./table.utils";

/** The rules for a game mode and its options. */
export function rulesFor(setup: GameSetup): Rules {
  switch (setup.mode) {
    case "classic":
      return klondikeRules(setup.options);
    case "spider":
      return spiderRules(setup.options);
    case "freecell":
      return freecellRules(setup.options);
  }
}

/** True when `deck` holds exactly the cards of the game, in any order. */
export function isCompleteDeck(rules: Rules, deck: readonly Card[]): boolean {
  const expected = new Set(rules.cards);

  return (
    deck.length === expected.size &&
    new Set(deck).size === expected.size &&
    deck.every((card) => expected.has(card))
  );
}

/** Plays all `actions` from the deal; null when one of them is against the rules. */
export function replay(
  rules: Rules,
  deck: readonly Card[],
  actions: readonly Action[],
): TableState | null {
  let table: TableState | null = rules.start(deck);

  for (const action of actions) {
    table = rules.apply(table, action);

    if (!table) return null;
  }

  return table;
}

/** A table and the actions that led to it from the one before. */
export interface PlayedActions {
  /** Table after all actions. */
  table: TableState;
  /** The player's action, followed by the automatic ones. */
  actions: Action[];
}

/**
 * Plays the player's `action` and then, if wanted, every safe move to the
 * foundations. Taking a card off a foundation is never undone by an automatic move.
 */
export function play(
  rules: Rules,
  table: TableState,
  action: Action,
  autoMove: boolean,
): PlayedActions | null {
  let current = rules.apply(table, action);

  if (!current) return null;

  const actions: Action[] = [action];
  const isTakeBack = action.type === "move" && isFoundation(action.from);

  if (!autoMove || isTakeBack) return { table: current, actions };

  for (let next = rules.autoAction(current); next; next = rules.autoAction(current)) {
    const after = rules.apply(current, next);

    if (!after) break;

    current = after;
    actions.push(next);
  }

  return { table: current, actions };
}

/** Actions without the player's last one and the automatic moves that followed it. */
export function withoutLastTurn(actions: readonly Action[]): Action[] {
  const last = actions.findLastIndex((action) => action.type === "stock" || !action.auto);

  return actions.slice(0, Math.max(0, last));
}

/** Every pile that takes the top `count` cards of `from`. */
export function targetsFor(rules: Rules, table: TableState, from: PileId, count: number): PileId[] {
  const ids = Object.keys(table.piles) as PileId[];

  return ids.filter((to) => rules.apply(table, { type: "move", from, count, to }) !== null);
}

/**
 * How many cards a tap on card `index` of a pile picks up: from there to the top,
 * or the longest part of that which may be moved. 0 when nothing can be picked.
 */
export function pickCount(rules: Rules, table: TableState, pile: PileId, index: number): number {
  const size = cardsOf(table, pile).length;

  for (let first = index; first < size; first++) {
    if (rules.canPick(table, pile, first)) return size - first;

    if (!isTableau(pile)) return 0;
  }

  return 0;
}

/** The foundation that takes the top card of `from`, or null. */
export function foundationFor(rules: Rules, table: TableState, from: PileId): PileId | null {
  const targets = targetsFor(rules, table, from, 1);

  return foundationIds(Object.keys(table.piles).length).find((id) => targets.includes(id)) ?? null;
}
