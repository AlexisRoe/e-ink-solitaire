import type { GameSetup } from "@/engine/options.types";
import { pile, tableWith } from "@/test/games.utils";
import { decideTap } from "./table-tap.utils";

const CLASSIC: GameSetup = { mode: "classic", options: { draw: 1, passes: 0, scoring: true } };
const context = tableWith(CLASSIC, {
  t0: pile("8h 7s 6h", 1),
  t1: pile("8d"),
  t2: pile("Ac"),
  t3: pile("Kc"),
});
const none = { ...context, selection: null };

describe("decideTap", () => {
  it("deals from the stock whatever is selected", () => {
    expect(decideTap(none, "stock", null)).toEqual({ type: "act", action: { type: "stock" } });
  });

  it("picks up cards and ignores free areas", () => {
    expect(decideTap(none, "t0", 1)).toEqual({ type: "select" });
    expect(decideTap(none, "t0", null)).toEqual({ type: "deselect" });
    expect(decideTap(none, "f0", null)).toEqual({ type: "deselect" });
  });

  it("moves to a fitting pile, else picks up the tapped cards", () => {
    const selected = { ...context, selection: { pile: "t0", count: 2 } as const };

    expect(decideTap(selected, "t1", 0)).toEqual({
      type: "act",
      action: { type: "move", from: "t0", count: 2, to: "t1" },
    });
    expect(decideTap(selected, "t3", 0)).toEqual({ type: "select" });
    expect(decideTap(selected, "t6", null)).toEqual({ type: "deselect" });
  });

  it("sends a card tapped twice to a foundation, or puts it down", () => {
    const ace = { ...context, selection: { pile: "t2", count: 1 } as const };
    const run = { ...context, selection: { pile: "t0", count: 2 } as const };

    expect(decideTap(ace, "t2", 0)).toEqual({
      type: "act",
      action: { type: "move", from: "t2", count: 1, to: "f0" },
    });
    expect(decideTap(run, "t0", 1)).toEqual({ type: "deselect" });
    expect(decideTap(run, "t0", 2)).toEqual({ type: "select" });
  });
});
