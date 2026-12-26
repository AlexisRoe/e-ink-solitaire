import type { Card } from "@/engine/cards.utils";
import type { GameSetup } from "@/engine/options.types";
import type { Action } from "@/engine/table.types";

/** State of a game. */
export type GameStatus = "playing" | "won" | "given-up";

/** An open game as it is persisted; the table follows from the deck and the actions. */
export interface Game {
  /** Game mode with the rule settings fixed at the start. */
  setup: GameSetup;
  /** Shuffled cards in dealing order. */
  deck: Card[];
  /** Windows deal number (FreeCell), else null. */
  dealNumber: number | null;
  /** Everything played so far. */
  actions: Action[];
  /** Playing time so far in milliseconds. */
  playedMs: number;
  /** Playing, or over and waiting for the player's name. */
  status: GameStatus;
  /** Number of the history entry once the game is over, else null. */
  entry: number | null;
}
