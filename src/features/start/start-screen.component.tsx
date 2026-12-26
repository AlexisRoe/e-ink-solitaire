import { GAME_MODES, MODE_NAMES } from "@/engine/options.constants";
import type { GameMode, OptionsByMode } from "@/engine/options.types";
import { setupText } from "@/features/dialogs/game-text.utils";
import { setupFor } from "@/stores/settings.store";
import { ModeArt } from "./mode-art.component";

/** What each game is about, in one sentence. */
const DESCRIPTIONS: Readonly<Record<GameMode, string>> = {
  classic: "Sort the deck into four suits. The one everybody knows.",
  spider: "Two decks, ten columns, eight runs from king to ace.",
  freecell: "All cards open, a few free cells: almost pure strategy.",
};

/** Props of {@link StartScreen}. */
interface StartScreenProps {
  /** Rule settings per game. */
  options: OptionsByMode;
  /** Deals a new game. */
  onPlay: (mode: GameMode) => void;
  /** Opens the rules of a game. */
  onRules: (mode: GameMode) => void;
  /** Opens the settings of a game, or the general ones. */
  onSettings: (mode: GameMode | null) => void;
  /** Opens the history. */
  onHistory: () => void;
}

/** Choice between the three games, shown while no game is open. */
export function StartScreen({ options, onPlay, onRules, onSettings, onHistory }: StartScreenProps) {
  return (
    <main className="start">
      <header>
        <h1>Solitaire</h1>
        <button type="button" onClick={onHistory}>
          History
        </button>
        <button type="button" onClick={() => onSettings(null)}>
          Settings
        </button>
      </header>
      <div className="modes">
        {GAME_MODES.map((mode) => (
          <section key={mode} className="mode" aria-label={MODE_NAMES[mode]}>
            <ModeArt mode={mode} />
            <h2>{MODE_NAMES[mode]}</h2>
            <p>{DESCRIPTIONS[mode]}</p>
            <p className="setup">{setupText(setupFor(mode, options))}</p>
            <button type="button" className="pri" onClick={() => onPlay(mode)}>
              Play
            </button>
            <div className="row">
              <button type="button" className="sm" onClick={() => onRules(mode)}>
                Rules
              </button>
              <button type="button" className="sm" onClick={() => onSettings(mode)}>
                Settings
              </button>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
