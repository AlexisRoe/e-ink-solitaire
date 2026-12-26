import {
  CELL_CHOICES,
  DRAW_CHOICES,
  GAME_MODES,
  PASS_CHOICES,
  SUIT_CHOICES,
} from "@/engine/options.constants";
import type { GameMode, GameSetup } from "@/engine/options.types";
import type { Action, PileId } from "@/engine/table.types";
import { STORED_ACTIONS_MAX } from "./storage.constants";

/** A parsed JSON object whose fields are not checked yet. */
type JsonObject = Record<string, unknown>;

/** Accepts any stored value, for data that is validated field by field afterwards. */
export const isAnything = (_value: unknown): _value is unknown => true;

/** True for a plain object. */
export function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** True for an integer in [min, max]. */
export function isInt(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

/** True for a non-negative safe integer, e.g. a count or a time in milliseconds. */
export function isCount(value: unknown): value is number {
  return isInt(value, 0, Number.MAX_SAFE_INTEGER);
}

/** True for a string of at most `max` characters. */
export function isStr(value: unknown, max: number): value is string {
  return typeof value === "string" && value.length <= max;
}

/** True when `value` is one of `choices`. */
export function isOneOf<T>(value: unknown, choices: readonly T[]): value is T {
  return (choices as readonly unknown[]).includes(value);
}

/** True for a known game mode. */
export const isGameMode = (value: unknown): value is GameMode => isOneOf(value, GAME_MODES);

/** True for a game mode with complete, valid options. */
export function isGameSetup(value: unknown): value is GameSetup {
  if (!isObject(value) || !isObject(value.options)) return false;

  const { options } = value;

  switch (value.mode) {
    case "classic":
      return (
        isOneOf(options.draw, DRAW_CHOICES) &&
        isOneOf(options.passes, PASS_CHOICES) &&
        typeof options.scoring === "boolean"
      );
    case "spider":
      return isOneOf(options.suits, SUIT_CHOICES) && typeof options.dealOnEmpty === "boolean";
    case "freecell":
      return isOneOf(options.cells, CELL_CHOICES);
    default:
      return false;
  }
}

/** Shape of a pile name; whether the pile exists is checked by the rules. */
const PILE_PATTERN = /^(?:[tfc]\d|stock|waste)$/;

/** True for a well-formed pile name. */
const isPileId = (value: unknown): value is PileId =>
  typeof value === "string" && PILE_PATTERN.test(value);

/** True for a well-formed action; whether it is legal is checked by replaying it. */
export function isAction(value: unknown): value is Action {
  if (!isObject(value)) return false;

  if (value.type === "stock") return true;

  return (
    value.type === "move" &&
    isPileId(value.from) &&
    isPileId(value.to) &&
    isInt(value.count, 1, Number.MAX_SAFE_INTEGER) &&
    (value.auto === undefined || value.auto === true)
  );
}

/** True for a list of well-formed actions of a sane length. */
export function isActionList(value: unknown): value is Action[] {
  return Array.isArray(value) && value.length <= STORED_ACTIONS_MAX && value.every(isAction);
}
