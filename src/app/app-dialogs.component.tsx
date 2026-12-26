import type { DialogState } from "@/features/dialogs/dialog.types";
import { GameOverDialog } from "@/features/dialogs/game-over-dialog.component";
import { HistoryDialog } from "@/features/dialogs/history-dialog.component";
import { RulesDialog } from "@/features/dialogs/rules-dialog.component";
import { SettingsDialog } from "@/features/dialogs/settings-dialog.component";
import { ConfirmDialog, MenuDialog } from "@/features/dialogs/simple-dialogs.component";
import { shownScore, useGameStore } from "@/stores/game.store";
import { useHistoryStore } from "@/stores/history.store";
import { useSettingsStore } from "@/stores/settings.store";

/** Props of {@link AppDialogs}. */
interface AppDialogsProps {
  /** Open dialog, or null. */
  dialog: DialogState | null;
  /** Opens another dialog, or closes it with null. */
  setDialog: (dialog: DialogState | null) => void;
}

/** The open dialog. A finished game asks for the player's name before anything else. */
export function AppDialogs({ dialog, setDialog }: AppDialogsProps) {
  const { game, table, giveUp, finish, start } = useGameStore();
  const settings = useSettingsStore();
  const history = useHistoryStore();
  const close = () => setDialog(null);

  if (game && table && game.status !== "playing") {
    return (
      <GameOverDialog
        game={game}
        score={shownScore(game, table)}
        moves={table.moves}
        lastName={settings.lastName}
        onFinish={finish}
        onAgain={(name) => {
          finish(name);
          start(game.setup.mode);
        }}
      />
    );
  }

  switch (dialog?.kind) {
    case "menu": {
      const started = game !== null && game.actions.length > 0;

      return (
        <MenuDialog
          started={started}
          onRules={() => game && setDialog({ kind: "rules", mode: game.setup.mode })}
          onSettings={() => setDialog({ kind: "settings", mode: game?.setup.mode ?? null })}
          onHistory={() => setDialog({ kind: "history" })}
          onGiveUp={() => {
            if (!started) giveUp();

            setDialog(started ? { kind: "askGiveUp" } : null);
          }}
          onClose={close}
        />
      );
    }
    case "askGiveUp":
      return (
        <ConfirmDialog
          title="Give up this game?"
          text="It is recorded as lost in the history and cannot be continued."
          confirm="Give up"
          cancel="Keep playing"
          onConfirm={() => {
            giveUp();
            close();
          }}
          onCancel={close}
        />
      );
    case "noHint":
      return (
        <ConfirmDialog
          title={dialog.found === "lost" ? "Sorry, nothing left to do" : "Sorry, no hint found"}
          text={
            dialog.found === "lost"
              ? "No move helps any more: this game cannot be won from here. Do you want to give up or look for yourself?"
              : "I found no move that helps, but there may still be one. Do you want to give up or look for yourself?"
          }
          confirm="Give up"
          cancel="Look for myself"
          onConfirm={() => {
            giveUp();
            close();
          }}
          onCancel={close}
        />
      );
    case "rules":
      return <RulesDialog mode={dialog.mode} onClose={close} />;
    case "settings":
      return (
        <SettingsDialog
          settings={settings}
          mode={dialog.mode}
          onSave={(data) => {
            settings.save(data);
            close();
          }}
          onClose={close}
        />
      );
    case "history":
      return (
        <HistoryDialog
          entries={history.entries}
          onAskClear={() => setDialog({ kind: "askClear" })}
          onClose={close}
        />
      );
    case "askClear":
      return (
        <ConfirmDialog
          title="Clear the history?"
          text="This removes every recorded game and the statistics."
          confirm="Clear"
          cancel="Keep"
          onConfirm={() => {
            history.clear();
            setDialog({ kind: "history" });
          }}
          onCancel={() => setDialog({ kind: "history" })}
        />
      );
    default:
      return null;
  }
}
