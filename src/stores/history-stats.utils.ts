import type { HistoryEntry } from "./history.store";

/** Statistics over a list of games. */
export interface HistoryStats {
  /** Won and given up games. */
  played: number;
  /** Won games. */
  won: number;
  /** Share of won games in percent, rounded. */
  winRate: number;
  /** Highest score of a won game with points, or null. */
  bestScore: number | null;
  /** Shortest playing time of a won game in milliseconds, or null. */
  bestTime: number | null;
  /** Fewest moves of a won game, or null. */
  fewestMoves: number | null;
  /** Games won in a row up to the latest game. */
  currentStreak: number;
  /** Most games won in a row. */
  longestStreak: number;
}

/** Whole in percent. */
const PERCENT = 100;

/** Picks the best of `values` with `better`, or null when there are none. */
function best(values: number[], better: (...values: number[]) => number): number | null {
  return values.length ? better(...values) : null;
}

/** Statistics over `entries`, which are ordered oldest first. */
export function historyStats(entries: readonly HistoryEntry[]): HistoryStats {
  const wins = entries.filter((entry) => entry.won);
  const scores = wins.flatMap((entry) => (entry.score === null ? [] : [entry.score]));
  let currentStreak = 0;
  let longestStreak = 0;

  for (const entry of entries) {
    currentStreak = entry.won ? currentStreak + 1 : 0;
    longestStreak = Math.max(longestStreak, currentStreak);
  }

  return {
    played: entries.length,
    won: wins.length,
    winRate: entries.length ? Math.round((wins.length / entries.length) * PERCENT) : 0,
    bestScore: best(scores, Math.max),
    bestTime: best(
      wins.map((entry) => entry.playedMs),
      Math.min,
    ),
    fewestMoves: best(
      wins.map((entry) => entry.moves),
      Math.min,
    ),
    currentStreak,
    longestStreak,
  };
}
