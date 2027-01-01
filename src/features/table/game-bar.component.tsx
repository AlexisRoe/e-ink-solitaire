import { Button, Page, Text, Title } from "e-ink-ui-lib";
import { memo } from "react";
import { MODE_NAMES } from "@/engine/options.constants";
import type { GameMode } from "@/engine/options.types";

/** Props of {@link GameBar}. */
interface GameBarProps {
  /** Running game. */
  mode: GameMode;
  /** Windows deal number (FreeCell), else null. */
  dealNumber: number | null;
  /** Moves made. */
  moves: number;
  /** Score, or null for a game without points. */
  score: number | null;
  /** Show the hint button. */
  hintEnabled: boolean;
  /** Show the undo button. */
  undoEnabled: boolean;
  /** There is a move to take back. */
  canUndo: boolean;
  /** Points at a card to move. */
  onHint: () => void;
  /** Takes the last move back. */
  onUndo: () => void;
  /** Opens the menu. */
  onMenu: () => void;
}

/** Bar above the table. It shows no running clock, which would refresh the e-ink screen all the time. */
export const GameBar = memo(function GameBar({
  mode,
  dealNumber,
  moves,
  score,
  hintEnabled,
  undoEnabled,
  canUndo,
  onHint,
  onUndo,
  onMenu,
}: GameBarProps) {
  return (
    <Page.Header className="bar">
      <Title>{MODE_NAMES[mode]}</Title>
      {dealNumber !== null && <Text as="span">Deal {dealNumber}</Text>}
      <Text as="span" data-testid="moves">
        Moves <b>{moves}</b>
      </Text>
      {score !== null && (
        <Text as="span" data-testid="score">
          Score <b>{score}</b>
        </Text>
      )}
      {hintEnabled && <Button.Outlined onClick={onHint}>Hint</Button.Outlined>}
      {undoEnabled && (
        <Button.Outlined disabled={!canUndo} onClick={onUndo}>
          Undo
        </Button.Outlined>
      )}
      <Button.Outlined onClick={onMenu}>Menu</Button.Outlined>
    </Page.Header>
  );
});
