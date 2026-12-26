import { cards, pile, tableWith } from "@/test/games.utils";
import type { FreecellOptions, GameSetup } from "../options.types";
import type { PileId } from "../table.types";

const setup = (cells: FreecellOptions["cells"] = 4): GameSetup => ({
  mode: "freecell",
  options: { cells },
});
const move = (from: PileId, to: PileId, count = 1) => ({ type: "move", from, to, count }) as const;
const RUN = "9s 8h 7s 6h 5s 4h";
/** Blocks columns t2 to t7. */
const BLOCKED = Object.fromEntries([2, 3, 4, 5, 6, 7].map((i) => [`t${i}`, pile("Kc")]));

describe("FreeCell moves", () => {
  it("limits a group by free cells", () => {
    const { rules, table } = tableWith(setup(), { ...BLOCKED, t0: pile(RUN), t1: pile("9c") });
    const oneCellTaken = { ...table, piles: { ...table.piles, c0: pile("Kd") } };

    expect(rules.apply(table, move("t0", "t1", 5))?.piles.t1?.cards).toEqual(
      cards("9c 8h 7s 6h 5s 4h"),
    );
    expect(rules.apply(oneCellTaken, move("t0", "t1", 5))).toBeNull();
  });

  it("doubles the limit per other empty column, not for the target itself", () => {
    const { rules, table } = tableWith(setup(1), { ...BLOCKED, t0: pile(RUN) });
    const second = { ...table, piles: { ...table.piles, t2: pile("") } };

    expect(rules.apply(table, move("t0", "t1", 2))).not.toBeNull();
    expect(rules.apply(table, move("t0", "t1", 3))).toBeNull();
    expect(rules.apply(second, move("t0", "t1", 4))).not.toBeNull();
    expect(rules.apply(second, move("t0", "t1", 5))).toBeNull();
  });

  it("holds one card per cell and only as many cells as chosen", () => {
    const { rules, table } = tableWith(setup(2), { t0: pile("9s 8h"), c0: pile("Kd") });

    expect(rules.apply(table, move("t0", "c1"))?.piles.c1?.cards).toEqual(cards("8h"));
    expect(rules.apply(table, move("t0", "c0"))).toBeNull();
    expect(rules.apply(table, move("t0", "c2"))).toBeNull();
    expect(rules.apply(table, move("t0", "c1", 2))).toBeNull();
    expect(rules.apply(table, move("c0", "t5"))?.piles.t5?.cards).toEqual(cards("Kd"));
  });

  it("keeps cards on the foundations and has no stock", () => {
    const { rules, table } = tableWith(setup(), { f0: pile("Ah"), t0: pile("2s"), t1: pile("2h") });

    expect(rules.apply(table, move("f0", "t0"))).toBeNull();
    expect(rules.apply(table, move("t1", "f0"))).not.toBeNull();
    expect(rules.apply(table, { type: "stock" })).toBeNull();
  });
});
