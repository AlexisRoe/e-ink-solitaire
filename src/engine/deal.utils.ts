import type { Card } from "./cards.utils";
import { randomDealNumber, windowsDeal } from "./freecell/windows-deal.utils";
import { rulesFor } from "./game.utils";
import type { GameSetup } from "./options.types";
import { cryptoRandomInt, type RandomInt, shuffle } from "./random.utils";

/** The shuffled cards of a new game. */
export interface Deal {
  /** Cards in dealing order. */
  deck: Card[];
  /** Windows deal number (FreeCell), else null. */
  dealNumber: number | null;
}

/** Shuffles a new game. FreeCell uses the numbered Windows deals: `wanted`, or a random one. */
export function newDeal(
  setup: GameSetup,
  wanted: number | null = null,
  randomInt: RandomInt = cryptoRandomInt,
): Deal {
  if (setup.mode === "freecell") {
    const dealNumber = wanted ?? randomDealNumber(randomInt);

    return { deck: windowsDeal(dealNumber), dealNumber };
  }

  return { deck: shuffle(rulesFor(setup).cards, randomInt), dealNumber: null };
}
