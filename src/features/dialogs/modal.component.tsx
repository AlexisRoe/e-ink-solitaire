import { Flex, Title, Modal as UiModal, useEventListener } from "e-ink-ui-lib";
import type { ReactNode } from "react";

/** An open dropdown, which Escape closes before the dialog. */
const OPEN_DROPDOWN = '[aria-haspopup="listbox"][aria-expanded="true"]';

/** A button in the footer of a {@link Modal}. */
export interface DialogAction {
  /** Text on the button. */
  label: string;
  /** Called on a tap. */
  onClick: () => void;
  /** The button cannot be used now. */
  disabled?: boolean;
}

/** Props of {@link Modal}. */
interface ModalProps {
  /** Heading, also the dialog's accessible name. */
  title: string;
  /** Called on Escape. */
  onClose: () => void;
  /** Main action, a filled button on the right of the footer. */
  main: DialogAction;
  /** Other action, an outlined button on the left of the footer. */
  other?: DialogAction;
  /** Dialog content. */
  children: ReactNode;
  /** Control in the top right corner, next to the heading. */
  corner?: ReactNode;
  /** Use the wide box, e.g. for a row of tabs. */
  wide?: boolean;
  /** Fixed height, so the box never resizes with its content. */
  tall?: boolean;
  /** Centre the content, e.g. for the result of a game. */
  centered?: boolean;
  /** Text is being entered: on touch devices the box moves up, clear of the on-screen keyboard. */
  typing?: boolean;
}

/** Modal dialog: heading and footer buttons stay in place, the content scrolls. Escape closes it. */
export function Modal({
  title,
  onClose,
  main,
  other,
  children,
  corner,
  wide = false,
  tall = false,
  centered = false,
  typing = false,
}: ModalProps) {
  // While capturing, so an open dropdown is still there to be seen.
  useEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && !document.querySelector(OPEN_DROPDOWN)) onClose();
    },
    window,
    true,
  );

  const boxClass = [
    "box",
    wide && "wide",
    tall && "tall",
    centered && "centered",
    typing && "typing",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <UiModal
      open
      aria-label={title}
      className={boxClass}
      title={
        <Flex justify={centered ? "center" : "space-between"} align="center">
          <Title size="2">{title}</Title>
          {corner}
        </Flex>
      }
      scrollBody
      closeOnOverlayClick={false}
      // The library calls these after a tap on the two footer buttons.
      onClosed={other?.onClick ?? onClose}
      onAccept={main.onClick}
    >
      {children}
      {other && <UiModal.CloseButton disabled={other.disabled}>{other.label}</UiModal.CloseButton>}
      <UiModal.ActionButton disabled={main.disabled}>{main.label}</UiModal.ActionButton>
    </UiModal>
  );
}
