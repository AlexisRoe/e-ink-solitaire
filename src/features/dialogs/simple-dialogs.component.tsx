import { Button, Flex, Text } from "e-ink-ui-lib";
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
    <Modal
      title="Menu"
      onClose={onClose}
      main={{ label: "Back to game", onClick: onClose }}
      other={{ label: started ? "Give up" : "Choose another game", onClick: onGiveUp }}
    >
      <Flex gap="sm">
        <Button.Outlined fullWidth onClick={onRules}>
          Rules
        </Button.Outlined>
        <Button.Outlined fullWidth onClick={onSettings}>
          Settings
        </Button.Outlined>
        <Button.Outlined fullWidth onClick={onHistory}>
          History
        </Button.Outlined>
      </Flex>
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
    <Modal
      title={title}
      onClose={onCancel}
      main={{ label: cancel, onClick: onCancel }}
      other={{ label: confirm, onClick: onConfirm }}
    >
      <Text>{text}</Text>
    </Modal>
  );
}
