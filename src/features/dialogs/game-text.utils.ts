import type { GameSetup } from "@/engine/options.types";

/** Milliseconds per second. */
const SECOND_MS = 1000;

/** Seconds per minute and minutes per hour. */
const SIXTY = 60;

/** "1 move" or "2 moves". */
export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/** Playing time as m:ss, or h:mm:ss from one hour on. */
export function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / SECOND_MS);
  const seconds = String(totalSeconds % SIXTY).padStart(2, "0");
  const totalMinutes = Math.floor(totalSeconds / SIXTY);
  const hours = Math.floor(totalMinutes / SIXTY);
  const minutes = totalMinutes % SIXTY;

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

/** Date and time in the device locale. */
export function formatDate(time: number): string {
  return new Date(time).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
}

/** Passes through the stock in words. */
function passesText(passes: number): string {
  if (passes === 0) return "unlimited passes";

  return passes === 1 ? "1 pass" : `${passes} passes`;
}

/** The rule settings of a game in a few words, e.g. "draw 3, unlimited passes". */
export function setupText(setup: GameSetup): string {
  switch (setup.mode) {
    case "classic": {
      const { draw, passes, scoring } = setup.options;

      return `draw ${draw}, ${passesText(passes)}${scoring ? "" : ", no points"}`;
    }
    case "spider": {
      const { suits, dealOnEmpty } = setup.options;

      return `${plural(suits, "suit")}${dealOnEmpty ? ", free dealing" : ""}`;
    }
    case "freecell":
      return plural(setup.options.cells, "free cell");
  }
}
