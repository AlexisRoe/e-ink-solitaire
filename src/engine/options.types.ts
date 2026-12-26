/** The three games. */
export type GameMode = "classic" | "spider" | "freecell";

/** Rule settings of Classic Solitaire. */
export interface ClassicOptions {
  /** Cards turned from the stock at once. */
  readonly draw: 1 | 3;
  /** Passes through the stock; 0 is unlimited. */
  readonly passes: 0 | 1 | 3;
  /** Count points. */
  readonly scoring: boolean;
}

/** Rule settings of Spider. */
export interface SpiderOptions {
  /** Number of different suits. */
  readonly suits: 1 | 2 | 4;
  /** Allow dealing a new row while a column is empty. */
  readonly dealOnEmpty: boolean;
}

/** Rule settings of FreeCell. */
export interface FreecellOptions {
  /** Number of free cells. */
  readonly cells: 1 | 2 | 3 | 4;
}

/** Rule settings of every game. */
export interface OptionsByMode {
  /** Classic Solitaire. */
  readonly classic: ClassicOptions;
  /** Spider. */
  readonly spider: SpiderOptions;
  /** FreeCell. */
  readonly freecell: FreecellOptions;
}

/** A game mode together with its rule settings. */
export type GameSetup = {
  [Mode in GameMode]: { readonly mode: Mode; readonly options: OptionsByMode[Mode] };
}[GameMode];
