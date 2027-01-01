import { Input, Text } from "e-ink-ui-lib";
import { useState } from "react";
import { NAME_MAX_LENGTH } from "@/config/app.config";
import { MODE_NAMES } from "@/engine/options.constants";
import type { Game } from "@/stores/game.types";
import { type Figure, Figures } from "./figures.component";
import { formatDuration, setupText } from "./game-text.utils";
import { Modal } from "./modal.component";

/** Props of {@link GameOverDialog}. */
interface GameOverDialogProps {
  /** The finished game. */
  game: Game;
  /** Final score, or null for a game without points. */
  score: number | null;
  /** Moves made. */
  moves: number;
  /** Name entered after the last game. */
  lastName: string;
  /** Saves the name and goes to the game selection. */
  onFinish: (name: string) => void;
  /** Saves the name and deals the same game mode again. */
  onAgain: (name: string) => void;
}

/** Result of a finished game with the player's name to enter. */
export function GameOverDialog({
  game,
  score,
  moves,
  lastName,
  onFinish,
  onAgain,
}: GameOverDialogProps) {
  const [name, setName] = useState(lastName);
  // Stays on after leaving the field, so the buttons do not move away under a tap.
  const [typing, setTyping] = useState(false);
  const finish = () => onFinish(name.trim());
  const figures: Figure[] = [
    ["Moves", moves],
    ["Time", formatDuration(game.playedMs)],
  ];

  if (score !== null) figures.unshift(["Score", score]);

  return (
    <Modal
      title={game.status === "won" ? "You won!" : "Game given up"}
      onClose={finish}
      main={{ label: "Save", onClick: finish }}
      other={{ label: "Save and play again", onClick: () => onAgain(name.trim()) }}
      centered
      typing={typing}
    >
      <Text>
        {MODE_NAMES[game.setup.mode]} ({setupText(game.setup)}
        {game.dealNumber !== null && `, deal ${game.dealNumber}`})
      </Text>
      <Figures figures={figures} />
      <Input
        maxLength={NAME_MAX_LENGTH}
        autoComplete="off"
        useClear={false}
        value={name}
        onFocus={() => setTyping(true)}
        onChange={setName}
        onKeyDown={(event) => {
          if (event.key === "Enter") finish();
        }}
      >
        Your name (up to {NAME_MAX_LENGTH} characters)
      </Input>
    </Modal>
  );
}
