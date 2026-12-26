import { useState } from "react";
import { GAME_MODES, MODE_NAMES } from "@/engine/options.constants";
import type { GameMode } from "@/engine/options.types";
import type { HistoryEntry } from "@/stores/history.store";
import { historyStats } from "@/stores/history-stats.utils";
import { INK } from "@/styles/theme.constants";
import { formatDate, formatDuration, setupText } from "./game-text.utils";
import { Modal } from "./modal.component";

/** Shown for a value that does not exist. */
const NO_VALUE = "–";

/** Filter value for the games of every mode. */
const ALL = "all";

/** Choices of the filter. */
const FILTER_OPTIONS: readonly { value: GameMode | typeof ALL; label: string }[] = [
  { value: ALL, label: "All games" },
  ...GAME_MODES.map((mode) => ({ value: mode, label: MODE_NAMES[mode] })),
];

/** Props of {@link HistoryDialog}. */
interface HistoryDialogProps {
  /** Recorded games, oldest first. */
  entries: readonly HistoryEntry[];
  /** Asks to confirm clearing the history. */
  onAskClear: () => void;
  /** Closes the dialog. */
  onClose: () => void;
}

/**
 * Recorded games, newest first, with statistics; both follow the chosen game mode.
 * The dialog keeps its height, and only the list scrolls.
 */
export function HistoryDialog({ entries, onAskClear, onClose }: HistoryDialogProps) {
  const [filter, setFilter] = useState<GameMode | typeof ALL>(ALL);
  const visible = entries.filter((entry) => filter === ALL || entry.setup.mode === filter);
  const stats = historyStats(visible);
  const filterLabel = FILTER_OPTIONS.find(({ value }) => value === filter)?.label;
  // Points and moves of different games cannot be compared.
  const isComparable = filter !== ALL;
  const figures: [string, string | number][] = [
    ["Played", stats.played],
    ["Won", `${stats.won} (${stats.winRate} %)`],
    ["Winning streak", `${stats.currentStreak}, best ${stats.longestStreak}`],
    ["Best time", stats.bestTime === null ? NO_VALUE : formatDuration(stats.bestTime)],
  ];

  if (isComparable) figures.push(["Fewest moves", stats.fewestMoves ?? NO_VALUE]);

  if (isComparable && filter !== "freecell") {
    figures.push(["Best score", stats.bestScore ?? NO_VALUE]);
  }

  return (
    <Modal title="History" onClose={onClose} wide list tall>
      <label>
        Show
        <span className="select">
          {" "}
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as GameMode | typeof ALL)}
          >
            {FILTER_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <svg className="select-arrow" viewBox="0 0 16 10" aria-hidden="true">
            <path d="M2,2l6,6l6,-6" fill="none" stroke={INK} strokeWidth="2.5" />
          </svg>
        </span>
      </label>
      <dl className="result spread" data-testid="stats">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Name</th>
              <th>Game</th>
              <th>Result</th>
              <th className="n">Score</th>
              <th className="n">Moves</th>
              <th className="n">Time</th>
            </tr>
          </thead>
          <tbody>
            {visible.toReversed().map((entry) => (
              <tr key={entry.n}>
                <td>{formatDate(entry.end)}</td>
                <td>{entry.name || NO_VALUE}</td>
                <td>
                  {MODE_NAMES[entry.setup.mode]}
                  <small>
                    {setupText(entry.setup)}
                    {entry.dealNumber !== null && `, deal ${entry.dealNumber}`}
                  </small>
                </td>
                <td>{entry.won ? <b>Won</b> : "Given up"}</td>
                <td className="n">{entry.score ?? NO_VALUE}</td>
                <td className="n">{entry.moves}</td>
                <td className="n">{formatDuration(entry.playedMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && (
          <div className="empty">
            <b>{entries.length === 0 ? "No games yet" : `No games of ${filterLabel} yet`}</b>
            <p>Every game you win or give up appears here.</p>
          </div>
        )}
      </div>
      <div className="row">
        <button type="button" className="pri" onClick={onClose}>
          Close
        </button>
        <button type="button" disabled={entries.length === 0} onClick={onAskClear}>
          Clear history
        </button>
      </div>
    </Modal>
  );
}
