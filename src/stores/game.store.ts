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
import { findHint, type HintResult } from "@/engine/hint/hint.utils";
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
  /** Cards the hint points at, or null. */
  hint: Selection | null;
  /** Points at one card to move, and tells whether there was one. Nothing is moved. */
  showHint: () => HintResult["type"] | null;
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
const NO_GAME: OpenGame = { game: null, table: null };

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

/** True when both actions move the same cards to the same pile, or both use the stock. */
function isSameAction(action: Action, other: Action | undefined): boolean {
  if (action.type === "stock" || other?.type !== "move") return action.type === other?.type;

  return action.from === other.from && action.count === other.count && action.to === other.to;
}

/** The open game, persisted after every change. */
export const useGameStore = create<GameState>()((set, get) => {
  /** Time of the last counted moment, or null while the clock is stopped. */
  let countedUntil: number | null = Date.now();

  /**
   * Rest of the moves the last hint is part of. While the player follows them, the next
   * hint continues there, so hints never go back and forth.
   */
  let plan: readonly Action[] = [];

  /** Persists and shows a changed game. */
  const save = (game: Game | null, table: TableState | null) => {
    writeJson(GAME_STORAGE_KEY, game);
    set({ game, table, selection: null, hint: null });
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
    hint: null,
    load: () => {
      plan = [];
      set({ ...loadGame(), selection: null, hint: null });
    },
    showHint: () => {
      const { game, table } = get();

      if (!game || !table || game.status !== "playing") return null;

      if (!plan[0] || !rulesFor(game.setup).apply(table, plan[0])) {
        const result = findHint(game.setup, table);

        if (result.type !== "plan") return result.type;

        plan = result.plan;
      }

      const next = plan[0];

      if (!next) return null;

      const hint: Selection =
        next.type === "stock"
          ? { pile: "stock", count: 1 }
          : { pile: next.from, count: next.count };
      set({ hint, selection: null });

      return "plan";
    },
    start: (mode) => {
      const settings = useSettingsStore.getState();
      const setup = setupFor(mode, settings.options);
      const { deck, dealNumber } = newDeal(setup, settings.nextDeal);

      if (mode === "freecell") settings.save({ nextDeal: null });

      plan = [];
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
      set({ selection: count > 0 ? { pile, count } : null, hint: null });
    },
    deselect: () => set({ selection: null, hint: null }),
    act: (action) => {
      const { game, table } = get();

      if (!game || !table || game.status !== "playing") return false;

      const rules = rulesFor(game.setup);
      const played = play(rules, table, action, useSettingsStore.getState().autoMove);

      if (!played) return false;

      plan = isSameAction(action, plan[0]) ? plan.slice(1) : [];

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

      plan = [];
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
