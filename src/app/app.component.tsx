import { ModalProvider, Page } from "e-ink-ui-lib";
import { useCallback, useState } from "react";
import { CardBackSymbol } from "@/features/cards/card-back.component";
import type { DialogState } from "@/features/dialogs/dialog.types";
import { StartScreen } from "@/features/start/start-screen.component";
import { GameBar } from "@/features/table/game-bar.component";
import { Table } from "@/features/table/table.component";
import { usePlayClock } from "@/hooks/play-clock.hook";
import { usePwaAutoUpdate } from "@/hooks/pwa-update.hook";
import { useThemeEffect } from "@/hooks/theme.hook";
import { shownScore, useGameStore } from "@/stores/game.store";
import { useSettingsStore } from "@/stores/settings.store";
import { AppDialogs } from "./app-dialogs.component";
import { useTableTap } from "./table-tap.hook";

/** The open game, or the choice of a game when none is open, plus dialogs. */
export function App() {
  usePwaAutoUpdate();
  usePlayClock();
  const { game, table, selection, hint, start, undo, showHint } = useGameStore();
  const settings = useSettingsStore();
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const openMenu = useCallback(() => setDialog({ kind: "menu" }), []);
  const onHint = useCallback(() => {
    const found = showHint();

    if (found === "lost" || found === "unknown") setDialog({ kind: "noHint", found });
  }, [showHint]);
  const onTap = useTableTap();

  useThemeEffect(settings.theme);

  return (
    <ModalProvider>
      <CardBackSymbol back={settings.cardBack} />
      {game && table ? (
        <Page className="app">
          <GameBar
            mode={game.setup.mode}
            dealNumber={game.dealNumber}
            moves={table.moves}
            score={shownScore(game, table)}
            hintEnabled={settings.hintButton}
            undoEnabled={settings.undo}
            canUndo={game.status === "playing" && game.actions.length > 0}
            onHint={onHint}
            onUndo={undo}
            onMenu={openMenu}
          />
          <Page.Body>
            <Table
              setup={game.setup}
              table={table}
              selection={selection}
              hint={hint}
              showTargets={settings.hints}
              onTap={onTap}
            />
          </Page.Body>
        </Page>
      ) : (
        <StartScreen
          options={settings.options}
          onPlay={start}
          onRules={(mode) => setDialog({ kind: "rules", mode })}
          onSettings={(mode) => setDialog({ kind: "settings", mode })}
          onHistory={() => setDialog({ kind: "history" })}
        />
      )}
      <AppDialogs dialog={dialog} setDialog={setDialog} />
    </ModalProvider>
  );
}
