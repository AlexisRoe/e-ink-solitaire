import type { GameMode, OptionsByMode } from "./options.types";

/** All games in display order. */
export const GAME_MODES: readonly GameMode[] = ["classic", "spider", "freecell"];

/** Display name per game. */
export const MODE_NAMES: Readonly<Record<GameMode, string>> = {
  classic: "Classic Solitaire",
  spider: "Spider",
  freecell: "FreeCell",
};

/** Choices for the cards turned at once in Classic. */
export const DRAW_CHOICES = [1, 3] as const;

/** Choices for the passes through the stock in Classic; 0 is unlimited. */
export const PASS_CHOICES = [0, 3, 1] as const;

/** Choices for the number of suits in Spider. */
export const SUIT_CHOICES = [1, 2, 4] as const;

/** Choices for the number of free cells. */
export const CELL_CHOICES = [1, 2, 3, 4] as const;

/** Rule settings of a new installation. */
export const DEFAULT_OPTIONS: OptionsByMode = {
  classic: { draw: 1, passes: 0, scoring: true },
  spider: { suits: 1, dealOnEmpty: false },
  freecell: { cells: 4 },
};
