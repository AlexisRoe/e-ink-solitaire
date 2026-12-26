import { foundationFor, pickCount } from "@/engine/game.utils";
import type { Action, PileId, Rules, TableState } from "@/engine/table.types";
import { cardsOf } from "@/engine/table.utils";
import type { Selection } from "@/stores/game.store";

/** What a tap on the table does. */
export type TapResult = { type: "act"; action: Action } | { type: "select" } | { type: "deselect" };

/** Everything a tap depends on. */
export interface TapContext {
  /** Rules of the running game. */
  rules: Rules;
  /** Current table. */
  table: TableState;
  /** Picked up cards, or null. */
  selection: Selection | null;
}

/**
 * Decides what a tap on `pile` does. `index` is the tapped card, or null for the
 * free area of a pile. In order: the stock deals; a second tap on a single picked
 * card sends it to a foundation; picked cards move to the tapped pile if they fit;
 * otherwise the tapped cards are picked up instead.
 */
export function decideTap(
  { rules, table, selection }: TapContext,
  pile: PileId,
  index: number | null,
): TapResult {
  if (pile === "stock") return { type: "act", action: { type: "stock" } };

  if (selection && selection.pile === pile) {
    const selectedIndex = cardsOf(table, pile).length - selection.count;

    if (index === null || index === selectedIndex) {
      const to = selection.count === 1 ? foundationFor(rules, table, pile) : null;

      return to
        ? { type: "act", action: { type: "move", from: pile, count: 1, to } }
        : { type: "deselect" };
    }
  } else if (selection) {
    const action: Action = {
      type: "move",
      from: selection.pile,
      count: selection.count,
      to: pile,
    };

    if (rules.apply(table, action)) return { type: "act", action };
  }

  if (index !== null && pickCount(rules, table, pile, index) > 0) return { type: "select" };

  return { type: "deselect" };
}
