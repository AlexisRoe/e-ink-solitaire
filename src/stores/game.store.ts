import { create } from "zustand";
import { MAX_COUNTED_PAUSE_MS } from "@/config/app.config";
import { newDeal } from "@/engine/deal.utils";
import { windowsDeal } from "@/engine/freecell/windows-deal.utils";
import {
  isCompleteDeck,
  pickCount,
  play,
  replay,
  rulesFor,
  withoutLastTurn,
} from "@/engine/game.utils";
import type { GameMode } from "@/engine/options.types";
import type { Action, PileId, TableState } from "@/engine/table.types";
import { cardsOf } from "@/engine/table.utils";
import {
  isActionList,
  isAnything,
  isCount,
  isGameSetup,
  isObject,
  isOneOf,
} from "@/storage/guards.utils";
import { readJson, writeJson } from "@/storage/local-storage.utils";
import { GAME_STORAGE_KEY } from "@/storage/storage.constants";
import type { Game, GameStatus } from "./game.types";
import { useHistoryStore } from "./history.store";
import { setupFor, useSettingsStore } from "./settings.store";

/** Cards picked up by a tap. */
export interface Selection {
  /** Pile the cards lie on. */
  pile: PileId;
  /** Number of cards from the top. */
  count: number;
}

/** The open game with everything derived from it. */
interface OpenGame {
  /** The game, or null when none is open. */
  game: Game | null;
  /** Its current table. */
  table: TableState | null;
}

/** Game flow: state plus actions. */
export interface GameState extends OpenGame {
  /** Picked up cards, or null. */
  selection: Selection | null;
  /** Reads the open game from storage. */
  load: () => void;
  /** Deals a new game of `mode` with the current settings. */
  start: (mode: GameMode) => void;
  /** Picks up the cards from `index` to the top of `pile`, or puts them down when there are none. */
  select: (pile: PileId, index: number) => void;
  /** Puts the picked up cards down again. */
  deselect: () => void;
  /** Plays an action; false when it is against the rules. */
  act: (action: Action) => boolean;
  /** Takes the last turn back. */
  undo: () => void;
  /** Ends the game as lost. A game without a move is dropped and not recorded. */
  giveUp: () => void;
  /** Stores the player name of the finished game and closes it. */
  finish: (name: string) => void;
  /** Adds the time since the last action; `pause` stops the clock until `resumeClock`. */
  pauseClock: () => void;
  /** Starts counting the playing time again. */
  resumeClock: () => void;
}

/** No open game. */
const NO_GAME: OpenGame & { selection: null } = { game: null, table: null, selection: null };

/** Game states that can be stored. */
const STATUSES: readonly GameStatus[] = ["playing", "won", "given-up"];

/**
 * Rebuilds a stored game. The deck must be complete and every action legal,
 * otherwise the game is dropped.
 */
export function restoreGame(value: unknown): OpenGame {
  if (
    !isObject(value) ||
    !isGameSetup(value.setup) ||
    !Array.isArray(value.deck) ||
    !(value.dealNumber === null || isCount(value.dealNumber)) ||
    !isActionList(value.actions) ||
    !isCount(value.playedMs) ||
    !isOneOf(value.status, STATUSES) ||
    !(value.entry === null || isCount(value.entry))
  ) {
    return NO_GAME;
  }

  const { setup, deck, dealNumber, actions, playedMs, status, entry } = value;
  const rules = rulesFor(setup);

  if (!isCompleteDeck(rules, deck)) return NO_GAME;

  if (dealNumber !== null && windowsDeal(dealNumber).join() !== deck.join()) return NO_GAME;

  const table = replay(rules, deck, actions);
  const isWon = table !== null && rules.isWon(table);

  if (!table || isWon !== (status === "won") || (status === "playing") !== (entry === null)) {
    return NO_GAME;
  }

  return { game: { setup, deck, dealNumber, actions, playedMs, status, entry }, table };
}

/** Loads the open game from localStorage. */
function loadGame(): OpenGame {
  return restoreGame(readJson(GAME_STORAGE_KEY, isAnything, null));
}

/** Score to show for a game, or null when it is played without points. */
export function shownScore(game: Game, table: TableState): number | null {
  const { mode, options } = game.setup;
  const hasScore = mode === "spider" || (mode === "classic" && options.scoring);

  return hasScore ? table.score : null;
}

/** The open game, persisted after every change. */
export const useGameStore = create<GameState>()((set, get) => {
  /** Time of the last counted moment, or null while the clock is stopped. */
  let countedUntil: number | null = Date.now();

  /** Persists and shows a changed game. */
  const save = (game: Game | null, table: TableState | null) => {
    writeJson(GAME_STORAGE_KEY, game);
    set({ game, table, selection: null });
  };

  /** Playing time including the time since the last action; long pauses are capped. */
  const countTime = (game: Game): number => {
    const now = Date.now();
    const pause = countedUntil === null ? 0 : now - countedUntil;
    countedUntil = now;

    return game.playedMs + Math.min(Math.max(0, pause), MAX_COUNTED_PAUSE_MS);
  };

  /** Records the finished game under the last used name and shows the result. */
  const end = (game: Game, table: TableState, won: boolean) => {
    const entry = useHistoryStore.getState().add({
      name: useSettingsStore.getState().lastName,
      setup: game.setup,
      dealNumber: game.dealNumber,
      won,
      score: shownScore(game, table),
      moves: table.moves,
      playedMs: game.playedMs,
      end: Date.now(),
    });
    save({ ...game, status: won ? "won" : "given-up", entry }, table);
  };

  return {
    ...loadGame(),
    selection: null,
    load: () => set({ ...loadGame(), selection: null }),
    start: (mode) => {
      const settings = useSettingsStore.getState();
      const setup = setupFor(mode, settings.options);
      const { deck, dealNumber } = newDeal(setup, settings.nextDeal);

      if (mode === "freecell") settings.save({ nextDeal: null });

      countedUntil = Date.now();
      save(
        { setup, deck, dealNumber, actions: [], playedMs: 0, status: "playing", entry: null },
        rulesFor(setup).start(deck),
      );
    },
    select: (pile, index) => {
      const { game, table } = get();

      if (!game || !table || game.status !== "playing") return;

      const count = pickCount(rulesFor(game.setup), table, pile, index);
      set({ selection: count > 0 ? { pile, count } : null });
    },
    deselect: () => set({ selection: null }),
    act: (action) => {
      const { game, table } = get();

      if (!game || !table || game.status !== "playing") return false;

      const rules = rulesFor(game.setup);
      const played = play(rules, table, action, useSettingsStore.getState().autoMove);

      if (!played) return false;

      const next: Game = {
        ...game,
        actions: [...game.actions, ...played.actions],
        playedMs: countTime(game),
      };

      if (rules.isWon(played.table)) end(next, played.table, true);
      else save(next, played.table);

      return true;
    },
    undo: () => {
      const { game } = get();

      if (game?.status !== "playing" || !useSettingsStore.getState().undo) return;

      const actions = withoutLastTurn(game.actions);
      const table = replay(rulesFor(game.setup), game.deck, actions);
      save({ ...game, actions, playedMs: countTime(game) }, table);
    },
    giveUp: () => {
      const { game, table } = get();

      if (!game || !table || game.status !== "playing") return;

      if (game.actions.length === 0) save(null, null);
      else end({ ...game, playedMs: countTime(game) }, table, false);
    },
    finish: (name) => {
      const { game } = get();

      if (!game || game.entry === null) return;

      useSettingsStore.getState().save({ lastName: name });
      useHistoryStore.getState().rename(game.entry, name);
      save(null, null);
    },
    pauseClock: () => {
      const { game } = get();

      if (game?.status === "playing") {
        const counted = { ...game, playedMs: countTime(game) };
        writeJson(GAME_STORAGE_KEY, counted);
        set({ game: counted });
      }

      countedUntil = null;
    },
    resumeClock: () => {
      countedUntil = Date.now();
    },
  };
});

/** Index of the lowest picked up card of `pile`, or null when the selection is elsewhere. */
export function selectedIndex(
  table: TableState,
  selection: Selection | null,
  pile: PileId,
): number | null {
  if (selection?.pile !== pile) return null;

  return cardsOf(table, pile).length - selection.count;
}
