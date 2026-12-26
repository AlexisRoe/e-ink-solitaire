import { create } from "zustand";
import { NAME_MAX_LENGTH } from "@/config/app.config";
import { MAX_DEAL_NUMBER } from "@/engine/freecell/windows-deal.utils";
import { DEFAULT_OPTIONS } from "@/engine/options.constants";
import type { GameMode, GameSetup, OptionsByMode } from "@/engine/options.types";
import { CARD_BACKS, type CardBack } from "@/features/cards/card-back.constants";
import { isAnything, isGameSetup, isInt, isObject, isOneOf, isStr } from "@/storage/guards.utils";
import { readJson, writeJson } from "@/storage/local-storage.utils";
import { SETTINGS_STORAGE_KEY } from "@/storage/storage.constants";

/** Colour theme of the app. */
export type Theme = "light" | "dark";

/** User preferences. */
export interface SettingsData {
  /** Rule settings per game; they apply to new games. */
  options: OptionsByMode;
  /** Windows deal number for the next FreeCell game, or null for a random one. */
  nextDeal: number | null;
  /** Allow taking moves back. */
  undo: boolean;
  /** Move cards to the foundations by themselves once they are not needed any more. */
  autoMove: boolean;
  /** Show the hint button. */
  hintButton: boolean;
  /** Outline the piles the selected cards can go to. */
  hints: boolean;
  /** Pattern on the back of the cards. */
  cardBack: CardBack;
  /** Colour theme; light by default. */
  theme: Theme;
  /** Name entered after the last game. */
  lastName: string;
}

/** Default settings for a new installation. */
export const DEFAULT_SETTINGS: Readonly<SettingsData> = {
  options: DEFAULT_OPTIONS,
  nextDeal: null,
  undo: true,
  autoMove: true,
  hintButton: true,
  hints: true,
  cardBack: "lattice",
  theme: "light",
  lastName: "",
};

/** The game mode with its options from the settings. */
export function setupFor(mode: GameMode, options: OptionsByMode): GameSetup {
  return { mode, options: options[mode] } as GameSetup;
}

/** Validates the stored options per game; invalid ones fall back to the defaults. */
function sanitizeOptions(value: unknown): OptionsByMode {
  const stored = isObject(value) ? value : {};
  /** The stored options of `mode` if they are complete and valid, else its defaults. */
  const pick = <Mode extends GameMode>(mode: Mode): OptionsByMode[Mode] => {
    const setup = { mode, options: stored[mode] };

    return isGameSetup(setup) ? (setup.options as OptionsByMode[Mode]) : DEFAULT_OPTIONS[mode];
  };

  return { classic: pick("classic"), spider: pick("spider"), freecell: pick("freecell") };
}

/**
 * Validates stored settings field by field; missing or invalid fields fall back
 * to their defaults so a new field never resets the others.
 */
export function sanitizeSettings(value: unknown): SettingsData {
  const stored = isObject(value) ? value : {};
  /** The stored flag `key` if it is a boolean, else its default. */
  const flag = (key: "undo" | "autoMove" | "hintButton" | "hints") => {
    const storedFlag = stored[key];

    return typeof storedFlag === "boolean" ? storedFlag : DEFAULT_SETTINGS[key];
  };

  return {
    options: sanitizeOptions(stored.options),
    nextDeal: isInt(stored.nextDeal, 1, MAX_DEAL_NUMBER) ? stored.nextDeal : null,
    undo: flag("undo"),
    autoMove: flag("autoMove"),
    hintButton: flag("hintButton"),
    hints: flag("hints"),
    cardBack: isOneOf(stored.cardBack, CARD_BACKS) ? stored.cardBack : DEFAULT_SETTINGS.cardBack,
    theme: stored.theme === "dark" ? "dark" : "light",
    lastName: isStr(stored.lastName, NAME_MAX_LENGTH) ? stored.lastName : "",
  };
}

/** Settings plus their actions. */
export interface SettingsState extends SettingsData {
  /** Changes some settings and persists all of them. */
  save: (patch: Partial<SettingsData>) => void;
}

/** Loads the settings from localStorage. */
export function loadSettings(): SettingsData {
  return sanitizeSettings(readJson(SETTINGS_STORAGE_KEY, isAnything, null));
}

/** User settings, persisted locally. */
export const useSettingsStore = create<SettingsState>()((set, get) => ({
  ...loadSettings(),
  save: (patch) => {
    const clean = sanitizeSettings({ ...get(), ...patch });
    writeJson(SETTINGS_STORAGE_KEY, clean);
    set(clean);
  },
}));
