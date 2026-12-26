import type { Card } from "./cards.utils";

/** Name of a pile: tableau `t0`…, foundation `f0`…, free cell `c0`…, stock or waste. */
export type PileId = `t${number}` | `f${number}` | `c${number}` | "stock" | "waste";

/** Cards of one pile, bottom card first. */
export interface Pile {
  /** The cards; the last one lies on top. */
  readonly cards: readonly Card[];
  /** How many cards from the bottom are face down. */
  readonly down: number;
}

/** Everything on the table at one moment. */
export interface TableState {
  /** All piles by name. */
  readonly piles: Readonly<Partial<Record<PileId, Pile>>>;
  /** Current score. */
  readonly score: number;
  /** Moves made by the player; automatic moves do not count. */
  readonly moves: number;
  /** How often the waste was turned over to a new stock (Classic). */
  readonly recycles: number;
}

/** Moves the top `count` cards of one pile onto another. */
export interface MoveAction {
  /** Kind of action. */
  readonly type: "move";
  /** Source pile. */
  readonly from: PileId;
  /** Number of cards. */
  readonly count: number;
  /** Target pile. */
  readonly to: PileId;
  /** Made by the app, not by the player. */
  readonly auto?: true;
}

/** Turns cards from the stock, deals a row, or turns the waste over. */
export interface StockAction {
  /** Kind of action. */
  readonly type: "stock";
}

/** One step of a game; a deck and its list of actions describe a whole game. */
export type Action = MoveAction | StockAction;

/** The rules of one game with its options applied. All functions are pure. */
export interface Rules {
  /** Every card of the game, unshuffled. */
  readonly cards: readonly Card[];
  /** Deals the cards in the order of `deck`. */
  readonly start: (deck: readonly Card[]) => TableState;
  /** The table after `action`, or null when the action is against the rules. */
  readonly apply: (table: TableState, action: Action) => TableState | null;
  /** True when the cards from `index` to the top of `pile` may be picked up together. */
  readonly canPick: (table: TableState, pile: PileId, index: number) => boolean;
  /** True when the game is won. */
  readonly isWon: (table: TableState) => boolean;
  /** The next card that can go to a foundation without ever being missed, or null. */
  readonly autoAction: (table: TableState) => MoveAction | null;
}
