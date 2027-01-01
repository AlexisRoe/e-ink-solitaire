import { Select, State, Table } from "e-ink-ui-lib";
import { useState } from "react";
import { GAME_MODES, MODE_NAMES } from "@/engine/options.constants";
import type { GameMode } from "@/engine/options.types";
import type { HistoryEntry } from "@/stores/history.store";
import { historyStats } from "@/stores/history-stats.utils";
import { type Figure, Figures } from "./figures.component";
import { formatDate, formatDuration, setupText } from "./game-text.utils";
import { Modal } from "./modal.component";

/** Shown for a value that does not exist. */
const NO_VALUE = "–";

/** Filter value for the games of every mode. */
const ALL = "all";

/** Values of the filter. */
const FILTERS = [ALL, ...GAME_MODES] as const;

/** Name of a filter value. */
const filterName = (filter: GameMode | typeof ALL) =>
  filter === ALL ? "All games" : MODE_NAMES[filter];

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
  // Points and moves of different games cannot be compared.
  const isComparable = filter !== ALL;
  const figures: Figure[] = [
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
    <Modal
      title="History"
      onClose={onClose}
      main={{ label: "Close", onClick: onClose }}
      other={{ label: "Clear history", onClick: onAskClear, disabled: entries.length === 0 }}
      wide
      tall
      corner={
        <Select
          label="Show"
          placeholder=""
          value={filter}
          onChange={(value) => setFilter(FILTERS.find((mode) => mode === value) ?? ALL)}
        >
          {FILTERS.map((mode) => (
            <Select.Option key={mode} value={mode}>
              {filterName(mode)}
            </Select.Option>
          ))}
        </Select>
      }
    >
      <Figures figures={figures} />
      <div className="scroll">
        {visible.length === 0 ? (
          <State.Empty
            withBorder={false}
            title={entries.length === 0 ? "No games yet" : `No games of ${filterName(filter)} yet`}
            description="Every game you win or give up appears here."
          />
        ) : (
          <Table stickyHeader wrap>
            <Table.Head>
              <Table.HeaderCell>Date</Table.HeaderCell>
              <Table.HeaderCell>Name</Table.HeaderCell>
              <Table.HeaderCell>Game</Table.HeaderCell>
              <Table.HeaderCell>Result</Table.HeaderCell>
              <Table.HeaderCell className="n">Score</Table.HeaderCell>
              <Table.HeaderCell className="n">Moves</Table.HeaderCell>
              <Table.HeaderCell className="n">Time</Table.HeaderCell>
            </Table.Head>
            <Table.Body>
              {visible.toReversed().map((entry) => (
                <Table.Row key={entry.n} selectable={false}>
                  <Table.Cell>{formatDate(entry.end)}</Table.Cell>
                  <Table.Cell>{entry.name || NO_VALUE}</Table.Cell>
                  <Table.Cell>
                    {MODE_NAMES[entry.setup.mode]}
                    <br />
                    <small>
                      {setupText(entry.setup)}
                      {entry.dealNumber !== null && `, deal ${entry.dealNumber}`}
                    </small>
                  </Table.Cell>
                  <Table.Cell>{entry.won ? <b>Won</b> : "Given up"}</Table.Cell>
                  <Table.Cell className="n">{entry.score ?? NO_VALUE}</Table.Cell>
                  <Table.Cell className="n">{entry.moves}</Table.Cell>
                  <Table.Cell className="n">{formatDuration(entry.playedMs)}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
      </div>
    </Modal>
  );
}
