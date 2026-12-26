import { card, cards, pile, tableWith } from "@/test/games.utils";
import type { GameSetup } from "../options.types";
import type { Pile, PileId } from "../table.types";

const setup = (dealOnEmpty = false): GameSetup => ({
  mode: "spider",
  options: { suits: 4, dealOnEmpty },
});
const move = (from: PileId, to: PileId, count = 1) => ({ type: "move", from, to, count }) as const;
const RUN_TO_TWO = "Ks Qs Js 10s 9s 8s 7s 6s 5s 4s 3s 2s";

describe("Spider moves", () => {
  it("places by rank but moves together only in suit", () => {
    const { rules, table } = tableWith(setup(), {
      t0: pile("7h 6h"),
      t1: pile("7s 6h"),
      t2: pile("8c"),
    });

    expect(rules.apply(table, move("t0", "t2", 2))?.piles.t2?.cards).toEqual(cards("8c 7h 6h"));
    expect(rules.apply(table, move("t1", "t2", 2))).toBeNull();
    expect(rules.apply(table, move("t1", "t2", 1))).toBeNull();
    expect(rules.apply(table, move("t1", "t9", 1))).toMatchObject({ score: 499, moves: 1 });
    expect(rules.apply(table, move("t1", "f0", 1))).toBeNull();
  });

  it("takes a complete run off the table and turns up the card below", () => {
    const { rules, table } = tableWith(setup(), {
      t0: pile(`9h ${RUN_TO_TWO}`, 1),
      t1: pile("As"),
    });
    const after = rules.apply(table, move("t1", "t0"));

    expect(after?.piles.f0?.cards).toHaveLength(13);
    expect(after?.piles.t0).toEqual(pile("9h"));
    expect(after?.score).toBe(599);
  });

  it("keeps a run of mixed suits", () => {
    const { rules, table } = tableWith(setup(), { t0: pile(RUN_TO_TWO), t1: pile("Ah") });

    expect(rules.apply(table, move("t1", "t0"))?.piles.t0?.cards).toHaveLength(13);
  });
});

describe("Spider stock", () => {
  const stock: Pile = { cards: Array.from({ length: 10 }, (_, i) => card("5d", i)), down: 10 };
  const columns = (count: number, text: string) =>
    Object.fromEntries(Array.from({ length: count }, (_, i) => [`t${i}`, pile(text)]));

  it("deals one card onto every column", () => {
    const { rules, table } = tableWith(setup(), { stock, ...columns(10, "9c") });
    const after = rules.apply(table, { type: "stock" });

    expect(after?.piles.t0?.cards).toEqual([card("9c"), card("5d", 9)]);
    expect(after?.piles.t9?.cards).toEqual([card("9c"), card("5d", 0)]);
    expect(after?.score).toBe(499);
    expect(after && rules.apply(after, { type: "stock" })).toBeNull();
  });

  it("deals onto an empty column only if allowed or unavoidable", () => {
    const strict = tableWith(setup(), { stock, ...columns(9, "9c 8c") });
    const free = tableWith(setup(true), { stock, ...columns(9, "9c 8c") });
    const few = tableWith(setup(), { stock, ...columns(9, "9c") });

    expect(strict.rules.apply(strict.table, { type: "stock" })).toBeNull();
    expect(free.rules.apply(free.table, { type: "stock" })).not.toBeNull();
    expect(few.rules.apply(few.table, { type: "stock" })).not.toBeNull();
  });
});
