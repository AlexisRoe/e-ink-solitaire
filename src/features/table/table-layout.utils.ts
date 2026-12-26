import { SUIT_COUNT } from "@/engine/cards.constants";
import { FREECELL_COLUMNS } from "@/engine/freecell/freecell.utils";
import { KLONDIKE_COLUMNS } from "@/engine/klondike/klondike.utils";
import type { GameSetup } from "@/engine/options.types";
import { SPIDER_COLUMNS, SPIDER_RUNS } from "@/engine/spider/spider.utils";
import type { Pile, PileId } from "@/engine/table.types";
import { cellIds, foundationIds, isTableau, tableauIds } from "@/engine/table.utils";

/** Height of a card relative to its width. */
const CARD_RATIO = 1.4;

/** Largest share of the table height one card may take. */
const MAX_CARD_HEIGHT_SHARE = 0.25;

/** Smallest space between two cards, relative to the card width. */
const MIN_GAP_SHARE = 0.07;

/** Largest distance between two columns, relative to the card width. */
const MAX_PITCH_SHARE = 1.4;

/** Space above and below the top row in pixels. */
const ROW_GAP = 8;

/** Visible strip of a covered face-up card, relative to the card height. */
const FACE_UP_STEP = 0.27;

/** Visible strip of a covered face-down card, relative to the card height. */
const FACE_DOWN_STEP = 0.1;

/** Smallest visible strip of a face-down card in a long column, relative to the card height. */
const MIN_FACE_DOWN_STEP = 0.035;

/** Horizontal step between the open cards of the waste, relative to the card width. */
const WASTE_STEP = 0.42;

/** Position of a pile on the table in pixels. */
export interface PilePlace {
  /** Pile name. */
  readonly id: PileId;
  /** Left edge. */
  readonly x: number;
  /** Top edge. */
  readonly y: number;
}

/** Sizes and positions of everything on the table in pixels. */
export interface TableLayout {
  /** Card width. */
  readonly cardWidth: number;
  /** Card height. */
  readonly cardHeight: number;
  /** Height available for a column. */
  readonly columnHeight: number;
  /** Every pile, top row first. */
  readonly places: readonly PilePlace[];
}

/** Number of columns per game. */
const COLUMN_COUNTS = {
  classic: KLONDIKE_COLUMNS,
  spider: SPIDER_COLUMNS,
  freecell: FREECELL_COLUMNS,
} as const;

/** Piles of the top row with the column they stand above. */
function topRow(setup: GameSetup): [PileId, number][] {
  const columns = COLUMN_COUNTS[setup.mode];
  /** Foundations aligned with the last columns. */
  const foundations = (count: number) =>
    foundationIds(count).map((id, index): [PileId, number] => [id, columns - count + index]);

  switch (setup.mode) {
    case "classic":
      return [["stock", 0], ["waste", 1], ...foundations(SUIT_COUNT)];
    case "spider":
      return [["stock", 0], ...foundations(SPIDER_RUNS)];
    case "freecell":
      return [
        ...cellIds(setup.options.cells).map((id, index): [PileId, number] => [id, index]),
        ...foundations(SUIT_COUNT),
      ];
  }
}

/** Fits the table of a game into `width` × `height` pixels. */
export function tableLayout(setup: GameSetup, width: number, height: number): TableLayout {
  const columns = COLUMN_COUNTS[setup.mode];
  const cardWidth = Math.floor(
    Math.min(
      width / (columns * (1 + MIN_GAP_SHARE)),
      (height * MAX_CARD_HEIGHT_SHARE) / CARD_RATIO,
    ),
  );
  const cardHeight = Math.round(cardWidth * CARD_RATIO);
  const pitch = Math.min(width / columns, cardWidth * MAX_PITCH_SHARE);
  const left = (width - pitch * columns + pitch - cardWidth) / 2;
  const tableauTop = ROW_GAP + cardHeight + ROW_GAP;
  /** Left edge of a column. */
  const columnX = (column: number) => Math.round(left + column * pitch);

  return {
    cardWidth,
    cardHeight,
    columnHeight: Math.max(cardHeight, height - tableauTop - ROW_GAP),
    places: [
      ...topRow(setup).map(([id, column]) => ({ id, x: columnX(column), y: ROW_GAP })),
      ...tableauIds(columns).map((id, column) => ({ id, x: columnX(column), y: tableauTop })),
    ],
  };
}

/** One drawn card of a pile. */
export interface PlacedCard {
  /** Position in the pile, 0 is the bottom card. */
  readonly index: number;
  /** Offset from the left edge of the pile. */
  readonly x: number;
  /** Offset from the top edge of the pile. */
  readonly y: number;
}

/**
 * Offsets of a column. A column that is too long first squeezes its face-down
 * cards, then its open ones, until it fits.
 */
function placeColumn({ cards, down }: Pile, layout: TableLayout): PlacedCard[] {
  const { cardHeight, columnHeight } = layout;
  const space = columnHeight - cardHeight;
  const hiddenSteps = Math.min(down, Math.max(0, cards.length - 1));
  const openSteps = Math.max(0, cards.length - 1 - hiddenSteps);
  let downStep = cardHeight * FACE_DOWN_STEP;
  let upStep = cardHeight * FACE_UP_STEP;

  if (hiddenSteps * downStep + openSteps * upStep > space && hiddenSteps > 0) {
    const fitting = (space - openSteps * upStep) / hiddenSteps;
    downStep = Math.max(cardHeight * MIN_FACE_DOWN_STEP, fitting);
  }

  if (openSteps > 0) upStep = Math.min(upStep, (space - hiddenSteps * downStep) / openSteps);

  return cards.map((_, index) => ({
    index,
    x: 0,
    y: Math.round(
      Math.min(index, hiddenSteps) * downStep + Math.max(0, index - hiddenSteps) * upStep,
    ),
  }));
}

/** The cards of a pile that are drawn: whole columns, the open waste cards, else the top card. */
export function placeCards(
  id: PileId,
  pile: Pile,
  layout: TableLayout,
  openWaste: number,
): PlacedCard[] {
  if (isTableau(id)) return placeColumn(pile, layout);

  const visible = Math.min(id === "waste" ? openWaste : 1, pile.cards.length);
  const first = pile.cards.length - visible;

  return Array.from({ length: visible }, (_, offset) => ({
    index: first + offset,
    x: Math.round(offset * layout.cardWidth * WASTE_STEP),
    y: 0,
  }));
}
