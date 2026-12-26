import { useState } from "react";
import { NAME_MAX_LENGTH } from "@/config/app.config";
import { MODE_NAMES } from "@/engine/options.constants";
import type { Game } from "@/stores/game.types";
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

  return (
    <Modal
      title={game.status === "won" ? "You won!" : "Game given up"}
      onClose={finish}
      centered
      typing={typing}
    >
      <p>
        {MODE_NAMES[game.setup.mode]} ({setupText(game.setup)}
        {game.dealNumber !== null && `, deal ${game.dealNumber}`})
      </p>
      <dl className="result spread">
        {score !== null && (
          <div>
            <dt>Score</dt>
            <dd>{score}</dd>
          </div>
        )}
        <div>
          <dt>Moves</dt>
          <dd>{moves}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{formatDuration(game.playedMs)}</dd>
        </div>
      </dl>
      <label className="name-field">
        Your name
        <input
          type="text"
          className="name"
          maxLength={NAME_MAX_LENGTH}
          size={NAME_MAX_LENGTH}
          autoComplete="off"
          value={name}
          onFocus={() => setTyping(true)}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") finish();
          }}
        />
        <small>up to {NAME_MAX_LENGTH} characters</small>
      </label>
      <div className="row">
        <button type="button" className="pri" onClick={finish}>
          Save
        </button>
        <button type="button" onClick={() => onAgain(name.trim())}>
          Save and play again
        </button>
      </div>
    </Modal>
  );
}
