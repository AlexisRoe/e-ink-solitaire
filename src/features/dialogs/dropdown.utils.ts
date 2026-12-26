/** What a key does in a dropdown: highlight an option, choose it, close the list, or nothing. */
export type DropdownKey =
  { type: "highlight"; index: number } | { type: "choose" | "close" } | null;

/** Decides what `key` does with `count` options while option `index` is highlighted. */
export function dropdownKey(key: string, open: boolean, index: number, count: number): DropdownKey {
  if (!open) {
    return key === "ArrowDown" || key === "ArrowUp" ? { type: "highlight", index } : null;
  }

  switch (key) {
    case "ArrowDown":
      return { type: "highlight", index: Math.min(index + 1, count - 1) };
    case "ArrowUp":
      return { type: "highlight", index: Math.max(index - 1, 0) };
    case "Home":
      return { type: "highlight", index: 0 };
    case "End":
      return { type: "highlight", index: count - 1 };
    case "Enter":
    case " ":
      return { type: "choose" };
    case "Escape":
      return { type: "close" };
    default:
      return null;
  }
}
