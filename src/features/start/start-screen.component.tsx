import { Button, Card, Flex, Grid, Page, Text, Title } from "e-ink-ui-lib";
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

/** Narrowest tile in pixels; below that, the tiles go one below the other. */
const MIN_TILE_WIDTH = 280;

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
    <Page className="start">
      <Page.Header withBorder={false}>
        <Title>Solitaire</Title>
        <Button.Outlined onClick={onHistory}>History</Button.Outlined>
        <Button.Outlined onClick={() => onSettings(null)}>Settings</Button.Outlined>
      </Page.Header>
      <Page.Body>
        <Grid minColumnWidth={MIN_TILE_WIDTH}>
          {GAME_MODES.map((mode) => (
            <Card key={mode} className="mode" role="region" aria-label={MODE_NAMES[mode]}>
              <ModeArt mode={mode} />
              <Title size="2">{MODE_NAMES[mode]}</Title>
              <Text>{DESCRIPTIONS[mode]}</Text>
              <Text>
                <b>{setupText(setupFor(mode, options))}</b>
              </Text>
              <Button size="xl" onClick={() => onPlay(mode)}>
                Play
              </Button>
              <Flex gap="sm">
                <Button.Outlined fullWidth onClick={() => onRules(mode)}>
                  Rules
                </Button.Outlined>
                <Button.Outlined fullWidth onClick={() => onSettings(mode)}>
                  Settings
                </Button.Outlined>
              </Flex>
            </Card>
          ))}
        </Grid>
      </Page.Body>
    </Page>
  );
}
