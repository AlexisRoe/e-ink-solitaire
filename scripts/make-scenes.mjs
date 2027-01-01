// Writes scripts/screenshot-scenes.json: app states for the README screenshots,
// taken from the complete games in src/test/fixtures/won-games.json.
// Usage: node scripts/make-scenes.mjs && npm run format
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const games = JSON.parse(readFileSync(join(root, "src/test/fixtures/won-games.json"), "utf8"));

/** Saved game after the first `count` actions of a won game. */
const gameAt = (mode, count, playedMs) => ({
  ...games[mode],
  actions: games[mode].actions.slice(0, count),
  playedMs,
  status: "playing",
  entry: null,
});

const HOUR_MS = 3_600_000;
const END = Date.UTC(2026, 11, 26, 18, 0);

/** Example history: [mode, won, score, moves, minutes, name], oldest first. */
const history = [
  ["classic", false, 85, 61, 6, "ALEX"],
  ["classic", true, 640, 121, 9, "ALEX"],
  ["freecell", true, null, 97, 14, "MIA"],
  ["spider", true, 1068, 232, 21, "ALEX"],
  ["spider", false, 471, 29, 4, "MIA"],
  ["classic", true, 705, 108, 7, "MIA"],
  ["freecell", true, null, 84, 11, "ALEX"],
].map(([mode, won, score, moves, minutes, name], index) => ({
  n: index + 1,
  name,
  setup: games[mode].setup,
  dealNumber: mode === "freecell" ? index * 1871 + 617 : null,
  won,
  score,
  moves,
  playedMs: minutes * 60_000 + index * 7000,
  end: END - (7 - index) * 9 * HOUR_MS,
}));

const size = { width: 1280, height: 800 };
const settings = { lastName: "ALEX" };
const scene = (name, storage = {}, steps = [], extra = {}) => ({
  name,
  ...size,
  ...extra,
  storage: { solitaire_settings_v1: settings, solitaire_history_v1: history, ...storage },
  steps,
});
const play = (mode, count) => ({ solitaire_game_v1: gameAt(mode, count, 312_000) });
const within = (mode) => `[aria-label="${mode}"] button`;
/** Picks up the last card of the column that has the most places to go. */
const selectWithTargets = {
  eval: `(async () => {
    const pause = () => new Promise((done) => setTimeout(done, 30));
    const tops = [...document.querySelectorAll('[data-pile^="t"]')].map((pile) => [...pile.querySelectorAll("button.card")].at(-1)).filter(Boolean);
    let best = null;
    let most = 0;
    for (const top of tops) {
      top.click();
      await pause();
      const count = document.querySelectorAll(".mark.target").length;
      if (count > most) [best, most] = [top, count];
    }
    if (!document.querySelector(".mark.selected")?.parentElement.contains(best)) best.click();
    return true;
  })()`,
};

const scenes = [
  scene("start"),
  scene("classic", play("classic", 40)),
  scene("spider", play("spider", 90)),
  scene("hint", play("classic", 40), [{ click: "Hint" }]),
  scene("freecell", play("freecell", 12), [selectWithTargets]),
  scene("classic-dark", {
    ...play("classic", 60),
    solitaire_settings_v1: { ...settings, theme: "dark", cardBack: "diamonds" },
  }),
  scene("game-over", play("freecell", 25), [
    { click: "Menu" },
    { click: "Give up" },
    { click: "Give up", within: '[role="dialog"] button' },
  ]),
  scene("history", {}, [{ click: "History" }]),
  scene("settings", {}, [
    { click: "Settings", within: "header button" },
    { click: "Display", within: '[role="tab"]' },
  ]),
  scene("rules", {}, [{ click: "Rules", within: within("FreeCell") }]),
];

writeFileSync(join(root, "scripts/screenshot-scenes.json"), `${JSON.stringify(scenes, null, 2)}\n`);
