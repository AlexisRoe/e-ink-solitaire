import type { Card } from "@/engine/cards.utils";
import { makeCard } from "@/engine/cards.utils";
import { rulesFor } from "@/engine/game.utils";
import type { GameMode, GameSetup } from "@/engine/options.types";
import type { Action, Pile, PileId, Rules, TableState } from "@/engine/table.types";
import { GAME_STORAGE_KEY } from "@/storage/storage.constants";
import { useGameStore } from "@/stores/game.store";
import type { Game } from "@/stores/game.types";
import wonGames from "./fixtures/won-games.json";

/** A complete won game. */
interface WonGame {
  setup: GameSetup;
  deck: Card[];
  dealNumber: number | null;
  actions: Action[];
}

/** One complete won game per mode, played with automatic moves. */
export const WON_GAMES = wonGames as unknown as Record<GameMode, WonGame>;

/** The won game of `mode` after its first `count` actions (negative: without the last ones). */
export function gameAfter(mode: GameMode, count: number): Game {
  const { setup, deck, dealNumber, actions } = WON_GAMES[mode];

  return {
    setup,
    deck,
    dealNumber,
    actions: actions.slice(0, count),
    playedMs: 60_000,
    status: "playing",
    entry: null,
  };
}

/** Stores a game and loads it like a start of the app. */
export function openGame(game: unknown): void {
  localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(game));
  useGameStore.getState().load();
}

/** Card from text like "10h" or "Ks"; `copy` tells equal cards apart. */
export function card(text: string, copy = 0): Card {
  const rank = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"].indexOf(
    text.slice(0, -1),
  );

  return makeCard("cdhs".indexOf(text.slice(-1)), rank + 1, copy);
}

/** Cards from text like "Kh Qs Jd". */
export const cards = (text: string): Card[] =>
  text
    .split(" ")
    .filter(Boolean)
    .map((name) => card(name));

/** Pile with the first `down` cards face down. */
export const pile = (text: string, down = 0): Pile => ({ cards: cards(text), down });

/** Rules of a setup and its table with every pile empty except the given ones. */
export function tableWith(
  setup: GameSetup,
  piles: Partial<Record<PileId, Pile>>,
  rest: Partial<Omit<TableState, "piles">> = {},
): { rules: Rules; table: TableState } {
  const rules = rulesFor(setup);
  const start = rules.start(rules.cards);
  const empty = Object.fromEntries(
    Object.keys(start.piles).map((id) => [id, { cards: [], down: 0 }]),
  );

  return { rules, table: { ...start, ...rest, piles: { ...empty, ...piles } } };
}
