import { formatDuration, setupText } from "./game-text.utils";

it("formats playing times", () => {
  expect([0, 65_999, 3_600_000 + 125_000].map(formatDuration)).toEqual(["0:00", "1:05", "1:02:05"]);
});

it("describes rule settings", () => {
  expect(setupText({ mode: "classic", options: { draw: 3, passes: 1, scoring: false } })).toBe(
    "draw 3, 1 pass, no points",
  );
  expect(setupText({ mode: "classic", options: { draw: 1, passes: 3, scoring: true } })).toBe(
    "draw 1, 3 passes",
  );
  expect(setupText({ mode: "spider", options: { suits: 4, dealOnEmpty: true } })).toBe(
    "4 suits, free dealing",
  );
  expect(setupText({ mode: "freecell", options: { cells: 1 } })).toBe("1 free cell");
});
