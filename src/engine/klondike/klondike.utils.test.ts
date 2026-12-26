import { cards, pile, tableWith } from "@/test/games.utils";
import type { ClassicOptions, GameSetup } from "../options.types";
import type { PileId } from "../table.types";

const setup = (options: Partial<ClassicOptions> = {}): GameSetup => ({
  mode: "classic",
  options: { draw: 1, passes: 0, scoring: true, ...options },
});
const move = (from: PileId, to: PileId, count = 1) => ({ type: "move", from, to, count }) as const;

describe("Classic moves", () => {
  it("builds columns down in alternating colours and scores a turned card", () => {
    const { rules, table } = tableWith(setup(), {
      t0: pile("2c 6h", 1),
      t1: pile("7s"),
      t2: pile("7d"),
    });
    const after = rules.apply(table, move("t0", "t1"));

    expect(after?.piles.t1?.cards).toEqual(cards("7s 6h"));
    expect(after?.piles.t0).toEqual({ cards: cards("2c"), down: 0 });
    expect(after).toMatchObject({ score: 5, moves: 1 });
    expect(rules.apply(table, move("t0", "t2"))).toBeNull();
  });

  it("moves a whole open run but never face-down cards", () => {
    const { rules, table } = tableWith(setup(), {
      t0: pile("8h 7s 6h", 1),
      t1: pile("8d"),
      t2: pile("9c"),
    });

    expect(rules.apply(table, move("t0", "t1", 2))?.piles.t1?.cards).toEqual(cards("8d 7s 6h"));
    expect(rules.apply(table, move("t0", "t2", 3))).toBeNull();
    expect(rules.apply(table, move("t0", "t1", 9))).toBeNull();
  });

  it("lets only kings into an empty column", () => {
    const { rules, table } = tableWith(setup(), { t0: pile("Kh"), t1: pile("Qs") });

    expect(rules.apply(table, move("t0", "t5"))).not.toBeNull();
    expect(rules.apply(table, move("t1", "t5"))).toBeNull();
  });

  it("builds foundations up in suit and allows taking a card back", () => {
    const { rules, table } = tableWith(
      setup(),
      { f0: pile("Ah"), t0: pile("2h"), t1: pile("2d"), t2: pile("3s"), waste: pile("Ac 3c") },
      { score: 20 },
    );
    const up = rules.apply(table, move("t0", "f0"));

    expect(up?.score).toBe(30);
    expect(rules.apply(table, move("t1", "f0"))).toBeNull();
    expect(rules.apply(table, move("t1", "f1"))).toBeNull();
    expect(up && rules.apply(up, move("f0", "t2"))?.score).toBe(15);
    expect(rules.apply(table, move("waste", "f1"))).toBeNull();
    expect(rules.apply(table, move("t0", "waste"))).toBeNull();
  });

  it("scores 5 for a card from the waste", () => {
    const { rules, table } = tableWith(setup(), { waste: pile("6h"), t0: pile("7s") });

    expect(rules.apply(table, move("waste", "t0"))?.score).toBe(5);
  });
});

describe("Classic stock", () => {
  it("turns three cards, the last one on top", () => {
    const { rules, table } = tableWith(setup({ draw: 3 }), { stock: pile("Ac 2c 3c 4c", 4) });
    const first = rules.apply(table, { type: "stock" });
    const second = first && rules.apply(first, { type: "stock" });

    expect(first?.piles.waste?.cards).toEqual(cards("4c 3c 2c"));
    expect(second?.piles.waste?.cards).toEqual(cards("4c 3c 2c Ac"));
    expect(second && rules.apply(second, { type: "stock" })?.piles.stock).toEqual(
      pile("Ac 2c 3c 4c", 4),
    );
  });

  it.each([
    [1, 0],
    [3, 2],
  ] as const)("allows %i passes", (passes, recycles) => {
    const { rules, table } = tableWith(setup({ passes }), { waste: pile("Ac") });
    const recycled = Array.from({ length: 5 }).reduce<number>((count, _, index) => {
      return rules.apply({ ...table, recycles: index }, { type: "stock" }) ? count + 1 : count;
    }, 0);

    expect(recycled).toBe(recycles);
  });

  it("has nothing to turn without stock and waste", () => {
    const { rules, table } = tableWith(setup(), {});

    expect(rules.apply(table, { type: "stock" })).toBeNull();
  });

  it("charges new passes, never below zero", () => {
    const one = tableWith(setup(), { waste: pile("Ac") }, { score: 150 });
    const three = tableWith(setup({ draw: 3 }), { waste: pile("Ac") }, { score: 150 });
    const score = ({ rules, table }: typeof one, recycles: number, start = 150) =>
      rules.apply({ ...table, recycles, score: start }, { type: "stock" })?.score;

    expect(score(one, 0)).toBe(50);
    expect(score(one, 0, 30)).toBe(0);
    expect(score(three, 1)).toBe(150);
    expect(score(three, 2)).toBe(130);
  });

  it("counts no points when they are switched off", () => {
    const { rules, table } = tableWith(setup({ scoring: false }), { t0: pile("Ah") });

    expect(rules.apply(table, move("t0", "f0"))?.score).toBe(0);
  });
});

describe("Classic automatic moves", () => {
  it("moves a card only when no lower card of the other colour needs it", () => {
    const needed = tableWith(setup(), { f0: pile("Ah 2h"), t0: pile("3h"), t1: pile("2s") });
    const free = tableWith(setup(), {
      f0: pile("Ah 2h"),
      f1: pile("As 2s"),
      f2: pile("Ac 2c"),
      t0: pile("3h"),
    });

    expect(needed.rules.autoAction(needed.table)).toBeNull();
    expect(free.rules.autoAction(free.table)).toEqual({ ...move("t0", "f0"), auto: true });
  });
});
