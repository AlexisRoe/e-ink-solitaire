import "@testing-library/jest-dom/vitest";
import { useGameStore } from "./src/stores/game.store";
import { useHistoryStore } from "./src/stores/history.store";
import { DEFAULT_SETTINGS, useSettingsStore } from "./src/stores/settings.store";

// Every test starts with empty storage, default settings, no history and no open game.
beforeEach(() => {
  localStorage.clear();
  useSettingsStore.setState({ ...DEFAULT_SETTINGS });
  useHistoryStore.setState({ entries: [] });
  useGameStore.getState().load();
  document.documentElement.removeAttribute("data-theme");
});
