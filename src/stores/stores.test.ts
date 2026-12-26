import { MAX_COUNTED_PAUSE_MS } from "@/config/app.config";
import { GAME_MODES } from "@/engine/options.constants";
import type { MoveAction } from "@/engine/table.types";
import { gameAfter, openGame, WON_GAMES } from "@/test/games.utils";
import { restoreGame, useGameStore } from "./game.store";
import { type HistoryEntry, loadHistory, sanitizeHistory, useHistoryStore } from "./history.store";
import { historyStats } from "./history-stats.utils";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  sanitizeSettings,
  useSettingsStore,
} from "./settings.store";

const store = () => useGameStore.getState();
const history = () => useHistoryStore.getState().entries;

describe("game store", () => {
  it.each(GAME_MODES)("starts %s and restores it after a restart", (mode) => {
    store().start(mode);
    const { game, table } = store();
    store().load();

    expect(store().game).toEqual(game);
    expect(store().table).toEqual(table);
    expect(game?.setup.mode).toBe(mode);
  });

  it.each(GAME_MODES)("restores %s in the middle of a game", (mode) => {
    openGame(gameAfter(mode, 40));

    expect(store().game?.actions).toHaveLength(40);
  });

  it.each(GAME_MODES)("records the win of %s once, right away", (mode) => {
    const { actions } = WON_GAMES[mode];
    const last = actions.findLastIndex((a) => a.type === "stock" || !a.auto);
    openGame(gameAfter(mode, last));
    useSettingsStore.getState().save({ lastName: "ALEX" });

    expect(store().act(actions[last] as MoveAction)).toBe(true);
    expect(store().game?.status).toBe("won");
    expect(history()).toMatchObject([{ n: 1, won: true, name: "ALEX", setup: { mode } }]);

    store().load();
    expect(store().game?.status).toBe("won");
    store().finish("MIA");

    expect(store().game).toBeNull();
    expect(loadHistory()).toMatchObject([{ name: "MIA" }]);
    expect(loadSettings().lastName).toBe("MIA");
  });

  it("records a given up game but drops one without a move", () => {
    store().start("classic");
    store().giveUp();
    expect(store().game).toBeNull();
    expect(history()).toEqual([]);

    openGame(gameAfter("spider", 5));
    store().giveUp();
    expect(store().game?.status).toBe("given-up");
    expect(history()).toMatchObject([{ won: false, moves: 5 }]);
    expect(store().act({ type: "stock" })).toBe(false);
  });

  it("undoes to the exact table before, unless undo is off", () => {
    store().start("classic");
    const before = store().table;
    store().act({ type: "stock" });
    const after = store().table;
    useSettingsStore.getState().save({ undo: false });
    store().undo();
    expect(store().table).toBe(after);

    useSettingsStore.getState().save({ undo: true });
    store().undo();
    expect(store().table).toEqual(before);
  });

  it("ignores illegal actions", () => {
    store().start("freecell");
    expect(store().act({ type: "stock" })).toBe(false);
    expect(store().game?.actions).toEqual([]);
  });

  it("deals the chosen FreeCell number once", () => {
    useSettingsStore.getState().save({ nextDeal: 617 });
    store().start("freecell");

    expect(store().game?.dealNumber).toBe(617);
    expect(useSettingsStore.getState().nextDeal).toBeNull();
  });

  it("counts playing time without pauses in the background and caps idle time", () => {
    vi.useFakeTimers();
    store().start("classic");
    vi.advanceTimersByTime(10_000);
    store().pauseClock();
    vi.advanceTimersByTime(500_000);
    store().resumeClock();
    vi.advanceTimersByTime(5_000);
    store().act({ type: "stock" });
    expect(store().game?.playedMs).toBe(15_000);

    vi.advanceTimersByTime(MAX_COUNTED_PAUSE_MS * 10);
    store().act({ type: "stock" });
    expect(store().game?.playedMs).toBe(15_000 + MAX_COUNTED_PAUSE_MS);
    vi.useRealTimers();
  });

  it.each([
    ["nothing", null],
    ["an unknown mode", { ...gameAfter("classic", 3), setup: { mode: "poker", options: {} } }],
    ["invalid options", { ...gameAfter("classic", 3), setup: { mode: "classic", options: {} } }],
    ["a duplicate card", { ...gameAfter("classic", 3), deck: new Array(52).fill(1) }],
    ["a wrong deal number", { ...gameAfter("freecell", 3), dealNumber: 2 }],
    [
      "an illegal action",
      { ...gameAfter("classic", 0), actions: [{ type: "move", from: "t0", to: "t0", count: 1 }] },
    ],
    [
      "a malformed action",
      {
        ...gameAfter("classic", 0),
        actions: [{ type: "move", from: "__proto__", to: "t0", count: 1 }],
      },
    ],
    ["a claimed win", { ...gameAfter("classic", 3), status: "won", entry: 1 }],
    ["a finished game without entry", { ...gameAfter("classic", 3), status: "given-up" }],
  ])("drops a stored game with %s", (_, value) => {
    expect(restoreGame(value)).toMatchObject({ game: null, table: null });
  });

  it("survives broken JSON", () => {
    localStorage.setItem("solitaire_game_v1", "{oops");
    store().load();
    expect(store().game).toBeNull();
  });
});

describe("settings", () => {
  it("keeps valid fields and replaces invalid ones", () => {
    const clean = sanitizeSettings({
      options: { classic: { draw: 3, passes: 1, scoring: false }, spider: { suits: 3 } },
      nextDeal: 32001,
      undo: false,
      hints: "yes",
      cardBack: "waves",
      theme: "pink",
      lastName: "TOOLONG",
    });

    expect(clean).toEqual({
      ...DEFAULT_SETTINGS,
      options: { ...DEFAULT_SETTINGS.options, classic: { draw: 3, passes: 1, scoring: false } },
      undo: false,
      cardBack: "waves",
    });
  });
});

describe("history", () => {
  const entry = (won: boolean, playedMs: number, moves: number, score: number | null) =>
    ({
      n: 1,
      name: "A",
      setup: gameAfter("classic", 0).setup,
      dealNumber: null,
      won,
      score,
      moves,
      playedMs,
      end: 1,
    }) satisfies HistoryEntry;

  it("computes statistics from won games only", () => {
    const entries = [
      entry(true, 90, 50, 300),
      entry(true, 60, 80, 500),
      entry(false, 5, 2, 900),
      entry(true, 70, 60, null),
    ];

    expect(historyStats(entries)).toEqual({
      played: 4,
      won: 3,
      winRate: 75,
      bestScore: 500,
      bestTime: 60,
      fewestMoves: 50,
      currentStreak: 1,
      longestStreak: 2,
    });
    expect(historyStats([])).toMatchObject({ winRate: 0, bestTime: null });
  });

  it("drops invalid entries", () => {
    const valid = entry(true, 1, 1, 1);

    expect(sanitizeHistory([valid, { ...valid, name: "TOOLONG" }, null])).toEqual([valid]);
    expect(sanitizeHistory("x")).toEqual([]);
  });
});
