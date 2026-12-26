import { create } from "zustand";
import { NAME_MAX_LENGTH } from "@/config/app.config";
import type { GameSetup } from "@/engine/options.types";
import { isAnything, isCount, isGameSetup, isInt, isObject, isStr } from "@/storage/guards.utils";
import { readJson, writeJson } from "@/storage/local-storage.utils";
import { HISTORY_STORAGE_KEY } from "@/storage/storage.constants";

/** One won or given up game in the history. */
export interface HistoryEntry {
  /** Running number, starting at 1. */
  n: number;
  /** Player name, "" when none was entered. */
  name: string;
  /** Game mode with the rule settings of this game. */
  setup: GameSetup;
  /** Windows deal number (FreeCell), else null. */
  dealNumber: number | null;
  /** True for a won game, false for one that was given up. */
  won: boolean;
  /** Final score, or null for a game without points. */
  score: number | null;
  /** Moves made. */
  moves: number;
  /** Playing time in milliseconds. */
  playedMs: number;
  /** End time in ms since the epoch. */
  end: number;
}

/** True for a structurally valid history entry. */
export function isHistoryEntry(value: unknown): value is HistoryEntry {
  return (
    isObject(value) &&
    isInt(value.n, 1, Number.MAX_SAFE_INTEGER) &&
    isStr(value.name, NAME_MAX_LENGTH) &&
    isGameSetup(value.setup) &&
    (value.dealNumber === null || isCount(value.dealNumber)) &&
    typeof value.won === "boolean" &&
    (value.score === null || Number.isSafeInteger(value.score)) &&
    isCount(value.moves) &&
    isCount(value.playedMs) &&
    isCount(value.end)
  );
}

/** Keeps the valid entries of stored history data. */
export function sanitizeHistory(value: unknown): HistoryEntry[] {
  return Array.isArray(value) ? value.filter(isHistoryEntry) : [];
}

/** Data of a new entry; the running number is assigned by the store. */
export type NewHistoryEntry = Omit<HistoryEntry, "n">;

/** History plus its actions. */
export interface HistoryState {
  /** Recorded games, oldest first. */
  entries: HistoryEntry[];
  /** Appends an entry and returns its running number. */
  add: (entry: NewHistoryEntry) => number;
  /** Sets the player name of entry `n`. */
  rename: (n: number, name: string) => void;
  /** Removes every entry. */
  clear: () => void;
}

/** Loads the history from localStorage. */
export function loadHistory(): HistoryEntry[] {
  return sanitizeHistory(readJson(HISTORY_STORAGE_KEY, isAnything, []));
}

/** Game history, persisted locally. */
export const useHistoryStore = create<HistoryState>()((set, get) => {
  /** Persists and shows `entries`. */
  const save = (entries: HistoryEntry[]) => {
    writeJson(HISTORY_STORAGE_KEY, entries);
    set({ entries });
  };

  return {
    entries: loadHistory(),
    add: (entry) => {
      const n = (get().entries.at(-1)?.n ?? 0) + 1;
      save([...get().entries, { n, ...entry }]);

      return n;
    },
    rename: (n, name) =>
      save(get().entries.map((entry) => (entry.n === n ? { ...entry, name } : entry))),
    clear: () => save([]),
  };
});
