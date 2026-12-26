import type { ReactNode } from "react";
import { INK, PAPER } from "@/styles/theme.constants";
import type { CardBack } from "./card-back.constants";

/** Id of the shared drawing every face-down card refers to. */
const BACK_SYMBOL_ID = "card-back";

/** Numbers `from`, `from + step`, … up to `to`. */
function range(from: number, to: number, step: number): number[] {
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
}

/** Pattern per card back, drawn in a field of 84 × 124 that cuts off whatever is outside. */
const PATTERNS: Readonly<Record<CardBack, ReactNode>> = {
  lattice: (
    <path
      d={range(-124, 208, 14)
        .map((x) => `M${x},0l124,124M${x},0l-124,124`)
        .join("")}
      stroke={INK}
      strokeWidth="3"
    />
  ),
  stripes: (
    <path
      d={range(0, 208, 14)
        .map((x) => `M${x},0l-124,124`)
        .join("")}
      stroke={INK}
      strokeWidth="6"
    />
  ),
  dots: (
    <path
      d={range(8, 124, 12)
        .flatMap((y, row) => range(row % 2 ? 12 : 6, 84, 12).map((x) => `M${x},${y}h0`))
        .join("")}
      stroke={INK}
      strokeWidth="7"
      strokeLinecap="round"
    />
  ),
  waves: (
    <path
      d={range(0, 130, 12)
        .map((y) => `M0,${y}q7,-11 14,0t14,0t14,0t14,0t14,0t14,0`)
        .join("")}
      fill="none"
      stroke={INK}
      strokeWidth="4"
    />
  ),
  diamonds: (
    <path
      d={range(0, 124, 15.5)
        .flatMap((y, row) =>
          range(row % 2 ? 10.5 : 0, 84, 21).map((x) => `M${x},${y - 14}l9,14l-9,14l-9,-14Z`),
        )
        .join("")}
      fill={INK}
    />
  ),
  frame: (
    <>
      <rect x="6" y="6" width="72" height="112" fill="none" stroke={INK} strokeWidth="3" />
      <rect x="14" y="14" width="56" height="96" fill={INK} />
    </>
  ),
};

/** Drawing of a card back in a box of 100 × 140. */
export function CardBackArt({ back }: { back: CardBack }) {
  return (
    <>
      <rect x="1" y="1" width="98" height="138" rx="9" fill={PAPER} stroke={INK} strokeWidth="2" />
      <svg x="8" y="8" width="84" height="124" viewBox="0 0 84 124" aria-hidden="true">
        {PATTERNS[back]}
        <rect x="1" y="1" width="82" height="122" fill="none" stroke={INK} strokeWidth="2" />
      </svg>
    </>
  );
}

/** Defines the chosen card back once; every {@link FaceDownCard} shows this drawing. */
export function CardBackSymbol({ back }: { back: CardBack }) {
  return (
    <svg className="defs" width="0" height="0" aria-hidden="true">
      <symbol id={BACK_SYMBOL_ID} viewBox="0 0 100 140">
        <CardBackArt back={back} />
      </symbol>
    </svg>
  );
}

/** Back of a card in the chosen pattern. */
export function FaceDownCard() {
  return (
    <svg viewBox="0 0 100 140" aria-hidden="true">
      <use href={`#${BACK_SYMBOL_ID}`} width="100" height="140" />
    </svg>
  );
}
