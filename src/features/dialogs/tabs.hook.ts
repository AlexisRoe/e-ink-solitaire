import { type KeyboardEvent, type RefObject, useRef, useState } from "react";
import { tabIndexForKey } from "./tabs.utils";

/** Selection state of a tab row. */
interface TabsState {
  /** Index of the selected tab. */
  selected: number;
  /** Selects a tab. */
  select: (index: number) => void;
  /** Goes on the element with the tab buttons as its children. */
  listRef: RefObject<HTMLDivElement | null>;
  /** Key handler of the tab row: arrow keys, Home and End select and focus a tab. */
  onKeyDown: (event: KeyboardEvent) => void;
}

/** Selected tab out of `count`, starting with `initial`, and its keyboard control. */
export function useTabs(count: number, initial = 0): TabsState {
  const [selected, setSelected] = useState(initial);
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    const next = tabIndexForKey(event.key, selected, count);

    if (next === null) return;

    event.preventDefault();
    setSelected(next);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return { selected, select: setSelected, listRef, onKeyDown };
}
