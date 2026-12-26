import type { GameSetup } from "@/engine/options.types";
import type { Pile } from "@/engine/table.types";
import { placeCards, tableLayout } from "./table-layout.utils";

const SETUPS: GameSetup[] = [
  { mode: "classic", options: { draw: 3, passes: 0, scoring: true } },
  { mode: "spider", options: { suits: 4, dealOnEmpty: false } },
  { mode: "freecell", options: { cells: 4 } },
];
const SCREENS = [
  [1024, 712],
  [1280, 744],
  [1404, 997],
  [800, 544],
] as const;
const numbers = (count: number) => Array.from({ length: count }, (_, i) => i);

describe.each(SETUPS)("layout of $mode", (setup) => {
  it.each(SCREENS)("keeps every pile on a %i × %i table without overlap", (width, height) => {
    const { places, cardWidth, cardHeight } = tableLayout(setup, width, height);

    for (const { id, x, y } of places) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + cardWidth).toBeLessThanOrEqual(width);
      expect(y + cardHeight).toBeLessThanOrEqual(height);
      const right = places.filter((other) => other.id !== id && other.y === y && other.x >= x);
      expect(right.every((other) => other.x >= x + cardWidth)).toBe(true);
    }
  });

  it.each(SCREENS)("squeezes long columns into a %i × %i table", (width, height) => {
    const layout = tableLayout(setup, width, height);

    for (const [size, down] of [
      [1, 0],
      [19, 6],
      [25, 5],
      [30, 0],
    ] as const) {
      const pile: Pile = { cards: numbers(size), down };
      const placed = placeCards("t0", pile, layout, 1);
      const last = placed.at(-1);

      expect((last?.y ?? 0) + layout.cardHeight).toBeLessThanOrEqual(layout.columnHeight + 1);
      expect(placed.every((card, i) => i === 0 || card.y > (placed[i - 1]?.y ?? 0))).toBe(true);
    }
  });
});

it("opens the last waste cards side by side and only the top card elsewhere", () => {
  const layout = tableLayout(SETUPS[0] as GameSetup, 1280, 744);
  const pile: Pile = { cards: numbers(5), down: 0 };

  expect(placeCards("waste", pile, layout, 3).map((card) => card.index)).toEqual([2, 3, 4]);
  expect(placeCards("f0", pile, layout, 3).map((card) => card.index)).toEqual([4]);
});
