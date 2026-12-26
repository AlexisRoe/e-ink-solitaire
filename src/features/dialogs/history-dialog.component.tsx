import { useState } from "react";
import { GAME_MODES, MODE_NAMES } from "@/engine/options.constants";
import type { GameMode } from "@/engine/options.types";
import type { HistoryEntry } from "@/stores/history.store";
import { historyStats } from "@/stores/history-stats.utils";
import { RadioGroup, type RadioOption } from "./form-fields.component";
import { formatDate, formatDuration, setupText } from "./game-text.utils";
import { Modal } from "./modal.component";

/** Shown for a value that does not exist. */
const NO_VALUE = "–";

/** Filter value for the games of every mode. */
const ALL = "all";

/** Choices of the filter. */
const FILTER_OPTIONS: readonly RadioOption<GameMode | typeof ALL>[] = [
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

/** Recorded games, newest first, with statistics; both follow the chosen game mode. */
export function HistoryDialog({ entries, onAskClear, onClose }: HistoryDialogProps) {
  const [filter, setFilter] = useState<GameMode | typeof ALL>(ALL);
  const visible = entries.filter((entry) => filter === ALL || entry.setup.mode === filter);
  const stats = historyStats(visible);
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
    <Modal title="History" onClose={onClose} wide list>
      <RadioGroup
        name="history-filter"
        legend="Show"
        options={FILTER_OPTIONS}
        value={filter}
        onChange={setFilter}
      />
      <dl className="result" data-testid="stats">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {visible.length > 0 ? (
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
        </div>
      ) : (
        <p>No games yet. Won and given up games appear here.</p>
      )}
      <div className="row">
        <button type="button" className="pri" onClick={onClose}>
          Close
        </button>
        {entries.length > 0 && (
          <button type="button" className="sm" onClick={onAskClear}>
            Clear history
          </button>
        )}
      </div>
    </Modal>
  );
}
