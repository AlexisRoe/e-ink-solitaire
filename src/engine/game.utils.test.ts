import { cards, gameAfter, WON_GAMES } from "@/test/games.utils";
import { makeCard, rankLabel, suitOf } from "./cards.utils";
import { newDeal } from "./deal.utils";
import { randomDealNumber, windowsDeal } from "./freecell/windows-deal.utils";
import { isCompleteDeck, replay, rulesFor, withoutLastTurn } from "./game.utils";
import { GAME_MODES } from "./options.constants";
import type { GameSetup } from "./options.types";
import { cryptoRandomInt, shuffle } from "./random.utils";
import type { TableState } from "./table.types";

const SETUPS: GameSetup[] = [
  { mode: "classic", options: { draw: 3, passes: 0, scoring: true } },
  { mode: "spider", options: { suits: 1, dealOnEmpty: false } },
  { mode: "spider", options: { suits: 2, dealOnEmpty: false } },
  { mode: "spider", options: { suits: 4, dealOnEmpty: false } },
  { mode: "freecell", options: { cells: 4 } },
];

const allCards = (table: TableState) =>
  Object.values(table.piles)
    .flatMap((pile) => pile?.cards ?? [])
    .sort((a, b) => a - b);

describe("new deals", () => {
  it.each(SETUPS)("deals every card exactly once: $mode $options", (setup) => {
    const rules = rulesFor(setup);
    const { deck } = newDeal(setup);
    const expected = [...rules.cards].sort((a, b) => a - b);

    expect(isCompleteDeck(rules, deck)).toBe(true);
    expect(new Set(expected).size).toBe(setup.mode === "spider" ? 104 : 52);
    expect(allCards(rules.start(deck))).toEqual(expected);
  });

  it("uses the chosen number of suits in Spider", () => {
    const suitCounts = SETUPS.slice(1, 4).map(
      (setup) => new Set(rulesFor(setup).cards.map(suitOf)).size,
    );

    expect(suitCounts).toEqual([1, 2, 4]);
  });

  it("rejects incomplete decks", () => {
    const rules = rulesFor({ mode: "freecell", options: { cells: 4 } });

    expect(isCompleteDeck(rules, rules.cards.slice(1))).toBe(false);
    expect(isCompleteDeck(rules, [...rules.cards.slice(1), 1])).toBe(false);
  });

  it("shuffles without losing items and stays in range", () => {
    const items = Array.from({ length: 52 }, (_, i) => i);
    const draws = Array.from({ length: 200 }, () => cryptoRandomInt(7));

    expect(shuffle(items).sort((a, b) => a - b)).toEqual(items);
    expect(draws.every((value) => value >= 0 && value < 7)).toBe(true);
  });
});

describe("Windows FreeCell deals", () => {
  it.each([
    [1, "Jd 2d 9h Jc 5d 7h 7c 5h", "Kd Kc 9s 5s Ad Qc Kh 3h"],
    [617, "7d Ad 5c 3s 5s 8c 2d Ah", "10d 7s Qd Ac 6d 8h As Kh"],
  ])("matches deal %i", (dealNumber, firstRow, secondRow) => {
    const deck = windowsDeal(dealNumber);

    expect(deck.slice(0, 8)).toEqual(cards(firstRow));
    expect(deck.slice(8, 16)).toEqual(cards(secondRow));
  });

  it("draws random numbers from 1 to 32000 without the unsolvable deal", () => {
    expect(randomDealNumber(() => 0)).toBe(1);
    expect(randomDealNumber(() => 11980)).toBe(11981);
    expect(randomDealNumber(() => 11981)).toBe(11983);
    expect(randomDealNumber((limit) => limit - 1)).toBe(32000);
  });
});

describe("complete games", () => {
  it.each(GAME_MODES)("%s: a whole game is legal, keeps all cards and wins", (mode) => {
    const { setup, deck, actions } = WON_GAMES[mode];
    const rules = rulesFor(setup);
    const expected = [...rules.cards].sort((a, b) => a - b);
    let table = rules.start(deck);

    for (const action of actions) {
      expect(rules.isWon(table)).toBe(false);
      const next = rules.apply(table, action);
      if (!next) throw new Error(`illegal: ${JSON.stringify(action)}`);
      table = next;
      expect(allCards(table)).toEqual(expected);
    }

    expect(rules.isWon(table)).toBe(true);
  });

  it("rejects a replay with an illegal action", () => {
    const { setup, deck } = WON_GAMES.freecell;
    const rules = rulesFor(setup);

    expect(replay(rules, deck, [{ type: "stock" }])).toBeNull();
    expect(replay(rules, deck, [{ type: "move", from: "t0", count: 1, to: "t0" }])).toBeNull();
  });

  it("takes back a move together with the automatic moves after it", () => {
    const { actions } = gameAfter("freecell", 1000);
    const lastManual = actions.findLastIndex((a) => a.type === "stock" || !a.auto);

    expect(lastManual).toBeLessThan(actions.length - 1);
    expect(withoutLastTurn(actions)).toEqual(actions.slice(0, lastManual));
    expect(withoutLastTurn([])).toEqual([]);
  });
});

it("labels cards", () => {
  expect(rankLabel(makeCard(2, 10, 3))).toBe("10");
});
