import { KING } from "@/engine/cards.constants";
import { type Card, rankLabel, rankOf, suitOf } from "@/engine/cards.utils";
import { INK, PAPER } from "@/styles/theme.constants";
import { Suit } from "./suit.component";

/** Number of picture ranks (jack, queen, king). */
const COURT_RANKS = 3;

/** Front of a card: rank and suit along the top edge, one large symbol below. */
export function CardFace({ card }: { card: Card }) {
  const suit = suitOf(card);
  const label = rankLabel(card);
  const isCourt = rankOf(card) > KING - COURT_RANKS;

  return (
    <svg viewBox="0 0 100 140" aria-hidden="true">
      <rect x="1" y="1" width="98" height="138" rx="9" fill={PAPER} stroke={INK} strokeWidth="2" />
      <text x="7" y="32" fontSize="36" fontWeight="700" fill={INK} letterSpacing="-2">
        {label}
      </text>
      <Suit suit={suit} x={80} y={20} size={27} />
      {isCourt ? (
        <>
          <rect x="17" y="45" width="66" height="85" fill="none" stroke={INK} strokeWidth="2.5" />
          <rect x="22" y="50" width="56" height="75" fill="none" stroke={INK} strokeWidth="1.5" />
          <text x="50" y="92" fontSize="46" fontWeight="700" fill={INK} textAnchor="middle">
            {label}
          </text>
          <Suit suit={suit} x={50} y={109} size={22} />
        </>
      ) : (
        <Suit suit={suit} x={50} y={88} size={62} />
      )}
    </svg>
  );
}
