import { type KeyboardEvent, useState } from "react";
import { dropdownKey } from "./dropdown.utils";

/** State and handlers of a dropdown. */
interface DropdownState {
  /** The list is shown. */
  open: boolean;
  /** Index of the highlighted option. */
  highlighted: number;
  /** Opens or closes the list. */
  toggle: () => void;
  /** Closes the list without choosing. */
  close: () => void;
  /** Chooses an option and closes the list. */
  choose: (index: number) => void;
  /** Key handler of the button, which keeps the focus while the list is open. */
  onKeyDown: (event: KeyboardEvent) => void;
}

/** Opens, closes and controls a dropdown with `count` options, of which `selected` is chosen. */
export function useDropdown(
  count: number,
  selected: number,
  onChoose: (index: number) => void,
): DropdownState {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(selected);
  const close = () => setOpen(false);

  const choose = (index: number) => {
    onChoose(index);
    close();
  };

  const toggle = () => {
    setHighlighted(selected);
    setOpen(!open);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const action = dropdownKey(event.key, open, highlighted, count);

    if (!action) return;

    // Keeps Escape from closing the dialog, and Enter from clicking the button.
    event.preventDefault();
    event.stopPropagation();

    if (action.type === "highlight") {
      setHighlighted(action.index);
      setOpen(true);
    } else if (action.type === "choose") {
      choose(highlighted);
    } else {
      close();
    }
  };

  return { open, highlighted, toggle, close, choose, onKeyDown };
}
