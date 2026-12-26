import { rulesFor } from "@/engine/game.utils";
import type { TapHandler } from "@/features/table/card.component";
import { decideTap } from "@/features/table/table-tap.utils";
import { useStableCallback } from "@/hooks/stable-callback.hook";
import { useGameStore } from "@/stores/game.store";

/** Tap handler of the table with a stable identity, so unchanged cards are not drawn again. */
export function useTableTap(): TapHandler {
  return useStableCallback((pile, index) => {
    const { game, table, selection, act, select, deselect } = useGameStore.getState();

    if (!game || !table) return;

    const tap = decideTap({ rules: rulesFor(game.setup), table, selection }, pile, index);

    if (tap.type === "act") act(tap.action);
    else if (tap.type === "select" && index !== null) select(pile, index);
    else deselect();
  });
}
