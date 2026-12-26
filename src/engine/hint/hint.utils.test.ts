import { gameAfter, pile, tableWith } from "@/test/games.utils";
import { play, replay, rulesFor } from "../game.utils";
import { GAME_MODES } from "../options.constants";
import type { GameSetup } from "../options.types";
import type { TableState } from "../table.types";
import { findHint } from "./hint.utils";

const CLASSIC: GameSetup = { mode: "classic", options: { draw: 1, passes: 0, scoring: true } };
const SPIDER: GameSetup = { mode: "spider", options: { suits: 4, dealOnEmpty: false } };
const FREECELL: GameSetup = { mode: "freecell", options: { cells: 1 } };
const move = (from: string, to: string, count = 1) => ({ type: "move", from, count, to });
const hint = (setup: GameSetup, piles: TableState["piles"]) =>
  findHint(setup, tableWith(setup, piles).table);

describe("findHint", () => {
  it("prefers turning up a hidden card", () => {
    const result = hint(CLASSIC, { t0: pile("2c 6h", 1), t1: pile("7s"), waste: pile("6d") });

    expect(result).toEqual({ type: "plan", plan: [move("t0", "t1")] });
  });

  it("points at the stock when a card in it helps", () => {
    const result = hint(CLASSIC, { stock: pile("6h 9c", 2), t0: pile("7s") });

    expect(result).toEqual({
      type: "plan",
      plan: [{ type: "stock" }, { type: "stock" }, move("waste", "t0")],
    });
  });

  it("knows that a game is lost although the stock can still be turned", () => {
    expect(hint(CLASSIC, { stock: pile("9c 9s", 2), t0: pile("3c 7s", 1) })).toEqual({
      type: "lost",
    });
  });

  it("deals a new row in Spider only when nothing else helps", () => {
    const stock = pile("Kc Kd Kh Ks Qc Qd Qh Qs Jc Jd", 10);
    const columns = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`t${i}`, pile("9c")]));

    expect(hint(SPIDER, { stock, ...columns })).toEqual({
      type: "plan",
      plan: [{ type: "stock" }],
    });
    expect(hint(SPIDER, { stock, ...columns, t3: pile("8c") })).toMatchObject({
      type: "plan",
      plan: [{ from: "t3" }],
    });
  });

  it("fills an empty column in Spider so that a row can be dealt", () => {
    const stock = pile("Kc Kd Kh Ks Qc Qd Qh Qs Jc Jd", 10);
    const columns = Object.fromEntries(
      Array.from({ length: 9 }, (_, i) => [`t${i}`, pile("9c 9d")]),
    );
    const result = hint(SPIDER, { stock, ...columns });

    expect(result.type === "plan" && result.plan.at(-1)).toEqual({ type: "stock" });
    expect(result.type === "plan" && result.plan).toHaveLength(2);
  });

  it("fills several empty columns in Spider before dealing", () => {
    const stock = pile("Kc Kd Kh Ks Qc Qd Qh Qs Jc Jd", 10);
    const columns = Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [`t${i}`, pile("9c 9d 9h 9s")]),
    );
    const result = hint(SPIDER, { stock, ...columns });

    expect(result.type === "plan" && result.plan.at(-1)).toEqual({ type: "stock" });
    expect(result.type === "plan" && result.plan).toHaveLength(5);
  });

  it("finds a hint in Spider with many movable runs and three empty columns", () => {
    const { setup, deck, actions } = gameAfter("spider", 90);
    const table = replay(rulesFor(setup), deck, actions) as TableState;

    expect(findHint(setup, table).type).toBe("plan");
  });

  it("clears the way to a foundation card in FreeCell", () => {
    const blocked = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`t${i}`, pile("Ks")]));

    expect(hint(FREECELL, { ...blocked, t0: pile("Ah 9c") })).toMatchObject({
      type: "plan",
      plan: [move("t0", "c0"), { from: "t0", count: 1 }],
    });
    expect(hint(FREECELL, { ...blocked, t0: pile("Ah 9c 4d"), c0: pile("Kd") })).toEqual({
      type: "lost",
    });
  });

  it.each(GAME_MODES)("%s: following hints always ends and stays legal", (mode) => {
    const { setup, deck, actions } = gameAfter(mode, 30);
    const rules = rulesFor(setup);
    let table = replay(rules, deck, actions);
    let turns = 0;

    while (table && !rules.isWon(table)) {
      const result = findHint(setup, table);

      if (result.type !== "plan") break;

      for (const action of result.plan) {
        // Automatic moves may already have done a later step.
        const played = play(rules, table, action, true);

        if (!played) break;

        table = played.table;
        turns++;
      }

      expect(turns).toBeLessThan(1000);
    }

    expect(turns).toBeGreaterThan(0);
  });
});
