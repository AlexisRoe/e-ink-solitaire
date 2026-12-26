import { Modal } from "./modal.component";

/** Props of {@link MenuDialog}. */
interface MenuDialogProps {
  /** A move has been made, so leaving the game means giving it up. */
  started: boolean;
  /** Opens the rules of this game. */
  onRules: () => void;
  /** Opens the settings. */
  onSettings: () => void;
  /** Opens the history. */
  onHistory: () => void;
  /** Leaves the game. */
  onGiveUp: () => void;
  /** Closes the menu. */
  onClose: () => void;
}

/** Menu of a running game. */
export function MenuDialog({
  started,
  onRules,
  onSettings,
  onHistory,
  onGiveUp,
  onClose,
}: MenuDialogProps) {
  return (
    <Modal title="Menu" onClose={onClose}>
      <div className="row">
        <button type="button" onClick={onRules}>
          Rules
        </button>
        <button type="button" onClick={onSettings}>
          Settings
        </button>
        <button type="button" onClick={onHistory}>
          History
        </button>
      </div>
      <div className="row">
        <button type="button" onClick={onGiveUp}>
          {started ? "Give up" : "Choose another game"}
        </button>
        <button type="button" className="pri" onClick={onClose}>
          Back to game
        </button>
      </div>
    </Modal>
  );
}

/** Props of {@link ConfirmDialog}. */
interface ConfirmDialogProps {
  /** The question. */
  title: string;
  /** What will happen. */
  text: string;
  /** Text of the button that goes ahead. */
  confirm: string;
  /** Text of the button that goes back. */
  cancel: string;
  /** Goes ahead. */
  onConfirm: () => void;
  /** Goes back. */
  onCancel: () => void;
}

/** Asks before something that cannot be taken back. */
export function ConfirmDialog({
  title,
  text,
  confirm,
  cancel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{text}</p>
      <div className="row">
        <button type="button" onClick={onConfirm}>
          {confirm}
        </button>
        <button type="button" className="pri" onClick={onCancel}>
          {cancel}
        </button>
      </div>
    </Modal>
  );
}
