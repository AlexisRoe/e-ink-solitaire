import type { GameMode } from "@/engine/options.types";

/** The open dialog. */
export type DialogState =
  | { kind: "menu" }
  | { kind: "history" }
  | { kind: "askClear" }
  | { kind: "askGiveUp" }
  | { kind: "noHint"; found: "lost" | "unknown" }
  | { kind: "rules"; mode: GameMode }
  | { kind: "settings"; mode: GameMode | null };
