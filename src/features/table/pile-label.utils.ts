import { cardName } from "@/engine/cards.utils";
import type { Pile, PileId } from "@/engine/table.types";
import { isTableau } from "@/engine/table.utils";

/** Spoken name of a pile, e.g. "Column 3". */
export function pileName(id: PileId): string {
  if (id === "stock") return "Stock";

  if (id === "waste") return "Waste";

  const number = Number(id.slice(1)) + 1;

  if (isTableau(id)) return `Column ${number}`;

  return id.startsWith("c") ? `Free cell ${number}` : `Foundation ${number}`;
}

/** Spoken description of a pile: its name and what lies on it. */
export function pileLabel(id: PileId, pile: Pile): string {
  const top = pile.cards.at(-1);

  if (top === undefined) return `${pileName(id)}, empty`;

  if (id === "stock") return `Stock, ${pile.cards.length} cards`;

  return `${pileName(id)}, top card ${cardName(top)}`;
}
