import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GAME_MODES, MODE_NAMES } from "@/engine/options.constants";
import { useGameStore } from "@/stores/game.store";
import { useHistoryStore } from "@/stores/history.store";
import { useSettingsStore } from "@/stores/settings.store";
import { gameAfter, openGame, WON_GAMES } from "@/test/games.utils";
import { App } from "./app.component";

const click = (name: string | RegExp, scope = screen as Pick<typeof screen, "getByRole">) =>
  userEvent.click(scope.getByRole("button", { name }));
const tile = (name: string) => within(screen.getByRole("region", { name }));
const dialog = () => within(screen.getByRole("dialog"));

describe("start", () => {
  it.each(GAME_MODES)("offers %s when no game is open and deals it", async (mode) => {
    render(<App />);
    await click("Play", tile(MODE_NAMES[mode]));

    expect(screen.getByRole("heading", { name: MODE_NAMES[mode] })).toBeVisible();
    expect(useGameStore.getState().game?.setup.mode).toBe(mode);
  });

  it("continues the open game instead of asking", () => {
    openGame(gameAfter("spider", 12));
    render(<App />);

    expect(screen.queryByRole("button", { name: "Play" })).toBeNull();
    expect(screen.getByTestId("moves")).toHaveTextContent("Moves 12");
  });

  it.each(GAME_MODES)("explains the rules of %s", async (mode) => {
    render(<App />);
    await click("Rules", tile(MODE_NAMES[mode]));

    expect(screen.getByRole("dialog", { name: `${MODE_NAMES[mode]}: rules` })).toHaveTextContent(
      "Goal:",
    );
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("playing", () => {
  it("turns a card, undoes it, and disables undo at the start", async () => {
    render(<App />);
    await click("Play", tile("Classic Solitaire"));
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();

    await click("Stock, 24 cards");
    expect(screen.getByRole("button", { name: "Stock, 23 cards" })).toBeInTheDocument();
    await click("Undo");
    expect(screen.getByRole("button", { name: "Stock, 24 cards" })).toBeInTheDocument();
  });

  it("moves a card by tapping it and then its outlined target", async () => {
    openGame(gameAfter("freecell", 0));
    const { container } = render(<App />);
    const top = useGameStore.getState().table?.piles.t0?.cards.at(-1);
    const column = screen.getByRole("region", { name: "Column 1" });
    const cards = within(column).getAllByRole("button");
    await userEvent.click(cards.at(-1) as HTMLElement);

    expect(container.querySelectorAll(".mark.selected")).toHaveLength(1);
    expect(container.querySelectorAll('[data-pile^="c"] .mark.target')).toHaveLength(4);
    await click("Free cell 2, empty");
    expect(useGameStore.getState().table?.piles.c1?.cards).toEqual([top]);
    expect(container.querySelectorAll(".mark")).toHaveLength(0);
  });

  it("hides the targets when hints are off", async () => {
    useSettingsStore.getState().save({ hints: false });
    openGame(gameAfter("freecell", 0));
    const { container } = render(<App />);
    const column = screen.getByRole("region", { name: "Column 1" });
    await userEvent.click(within(column).getAllByRole("button").at(-1) as HTMLElement);

    expect(container.querySelectorAll(".mark.selected")).toHaveLength(1);
    expect(container.querySelectorAll(".mark.target")).toHaveLength(0);
  });

  it("only touches the piles that change", () => {
    openGame(gameAfter("freecell", 0));
    const { container } = render(<App />);
    const column = screen.getByRole("region", { name: "Column 1" });
    const observer = new MutationObserver(() => {});
    observer.observe(container, { subtree: true, childList: true, attributes: true });
    const changedPiles = () =>
      new Set(
        observer
          .takeRecords()
          .map(({ target }) =>
            (target as Element).closest("[data-pile]")?.getAttribute("data-pile"),
          ),
      );
    // Synchronous, so the observer still holds the records.
    fireEvent.click(within(column).getAllByRole("button").at(-1) as HTMLElement);
    const marks = [...container.querySelectorAll(".mark")].map((mark) =>
      mark.closest("[data-pile]")?.getAttribute("data-pile"),
    );

    expect(changedPiles()).toEqual(new Set(marks));
    act(() => useGameStore.getState().deselect());
    observer.takeRecords();
    act(() => {
      useGameStore.getState().act({ type: "move", from: "t0", count: 1, to: "c0" });
    });
    const changed = [...changedPiles()].filter(Boolean);
    expect(new Set(changed)).toEqual(new Set(["t0", "c0"]));
    observer.disconnect();
  });
});

describe("hint", () => {
  it("marks one card without moving anything, until something is tapped", async () => {
    openGame(gameAfter("classic", 20));
    const { container } = render(<App />);
    const { table, game } = useGameStore.getState();
    const buttons = within(screen.getByRole("banner")).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["Hint", "Undo", "Menu"]);
    await click("Hint");
    await click("Hint");

    expect(container.querySelectorAll(".mark.hint")).toHaveLength(1);
    expect(container.querySelectorAll(".mark.selected, .mark.target")).toHaveLength(0);
    expect(useGameStore.getState().table).toBe(table);
    expect(useGameStore.getState().game).toBe(game);
    await click(/^Stock/);
    expect(container.querySelectorAll(".mark.hint")).toHaveLength(0);
  });

  it.each([
    ["lost", "Sorry, nothing left to do"],
    ["unknown", "Sorry, no hint found"],
  ] as const)("asks what to do when the search says %s", async (found, title) => {
    openGame(gameAfter("classic", 20));
    const original = useGameStore.getState().showHint;
    useGameStore.setState({ showHint: () => found });
    render(<App />);
    await click("Hint");
    expect(screen.getByRole("dialog", { name: title })).toBeInTheDocument();
    await click("Look for myself", dialog());
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(useGameStore.getState().game?.status).toBe("playing");

    await click("Hint");
    await click("Give up", dialog());
    expect(screen.getByRole("dialog", { name: "Game given up" })).toBeInTheDocument();
    useGameStore.setState({ showHint: original });
  });

  it("can be switched off in the settings", async () => {
    openGame(gameAfter("classic", 20));
    render(<App />);
    await click("Menu");
    await click("Settings", dialog());
    await userEvent.click(screen.getByRole("tab", { name: "Gameplay" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Show the hint button" }));
    await click("Save", dialog());

    expect(screen.queryByRole("button", { name: "Hint" })).toBeNull();
  });
});

describe("end of a game", () => {
  it("asks for a name of up to 5 characters after a win and remembers it", async () => {
    const { actions } = WON_GAMES.classic;
    const last = actions.findLastIndex((a) => a.type === "stock" || !a.auto);
    openGame(gameAfter("classic", last));
    render(<App />);
    act(() => {
      const action = actions[last];
      if (action) useGameStore.getState().act(action);
    });

    expect(screen.getByRole("dialog", { name: "You won!" })).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox"), "ALEXIS");
    expect(screen.getByRole("textbox")).toHaveValue("ALEXI");
    await click("Save", dialog());

    expect(screen.getAllByRole("button", { name: "Play" })).toHaveLength(3);
    expect(useHistoryStore.getState().entries).toMatchObject([{ name: "ALEXI", won: true }]);
  });

  it("gives up after a confirmation, offers the last name and can deal again", async () => {
    useSettingsStore.getState().save({ lastName: "MIA" });
    openGame(gameAfter("spider", 4));
    render(<App />);
    await click("Menu");
    await click("Give up", dialog());
    await click("Keep playing", dialog());
    expect(useGameStore.getState().game?.status).toBe("playing");

    await click("Menu");
    await click("Give up", dialog());
    await click("Give up", dialog());
    expect(screen.getByRole("dialog", { name: "Game given up" })).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("MIA");
    await click("Save and play again", dialog());

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(useGameStore.getState().game).toMatchObject({ status: "playing", actions: [] });
    expect(useHistoryStore.getState().entries).toMatchObject([{ name: "MIA", won: false }]);
  });

  it("leaves an untouched game without recording it", async () => {
    openGame(gameAfter("classic", 0));
    render(<App />);
    await click("Menu");
    await click("Choose another game", dialog());

    expect(screen.getAllByRole("button", { name: "Play" })).toHaveLength(3);
    expect(useHistoryStore.getState().entries).toEqual([]);
  });
});

describe("settings", () => {
  it("applies rules to the next game only and display settings at once", async () => {
    openGame(gameAfter("classic", 3));
    const { container } = render(<App />);
    await click("Menu");
    await click("Settings", dialog());
    const draw = screen.getByRole("radiogroup", { name: "Cards turned at once" });
    await userEvent.click(within(draw).getByRole("radio", { name: "3" }));
    await userEvent.click(screen.getByRole("tab", { name: "Display" }));
    await userEvent.click(screen.getByRole("radio", { name: "Dots" }));
    await userEvent.click(screen.getByRole("radio", { name: "Dark" }));
    const before = container.querySelector("symbol")?.innerHTML;
    await click("Save", dialog());

    expect(container.querySelector("symbol")?.innerHTML).not.toBe(before);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(useGameStore.getState().game?.setup.options).toMatchObject({ draw: 1 });
    expect(useSettingsStore.getState().options.classic.draw).toBe(3);
  });

  it("accepts only existing deal numbers", async () => {
    render(<App />);
    await click("Settings", tile("FreeCell"));
    const input = screen.getByRole("textbox");
    await userEvent.type(input, "99x999");
    expect(input).toHaveValue("99999");
    expect(dialog().getByRole("button", { name: "Save" })).toBeDisabled();
    await userEvent.clear(input);
    await userEvent.type(input, "617");
    await click("Save", dialog());

    expect(useSettingsStore.getState().nextDeal).toBe(617);
  });
});

describe("history", () => {
  it("filters by game, shows statistics and can be cleared", async () => {
    openGame(gameAfter("spider", 4));
    act(() => useGameStore.getState().giveUp());
    act(() => useGameStore.getState().finish("ALEX"));
    render(<App />);
    await click("History");
    expect(dialog().getByRole("cell", { name: "ALEX" })).toBeInTheDocument();
    expect(screen.getByTestId("figures")).toHaveTextContent("Played1Won0 (0 %)");
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("dialog", { name: "History" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    await userEvent.click(screen.getByRole("option", { name: "FreeCell" }));
    expect(dialog().getByText("No games of FreeCell yet")).toBeInTheDocument();

    await click("Clear history", dialog());
    await click("Clear", dialog());
    expect(useHistoryStore.getState().entries).toEqual([]);
    expect(dialog().getByText("No games yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear history" })).toBeDisabled();
  });
});
