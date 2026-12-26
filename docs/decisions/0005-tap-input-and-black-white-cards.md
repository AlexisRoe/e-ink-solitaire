# 0005. Tap instead of drag, and cards without colour

Date: 2026-12-26 · Status: accepted

## Context
E-ink screens refresh slowly and most show no colour. Dragging cards leaves smears, and red suits cannot be told from black ones by colour.

## Decision
- A card is picked up with one tap and moved with a second tap on its target. Possible targets get a dashed frame (can be turned off). Tapping a picked single card again sends it to its foundation.
- Hearts and diamonds are outlined, spades and clubs solid.
- Rank and suit stand along the top edge, which stays visible when cards overlap. Long columns squeeze face-down cards first, then open ones, so the table never scrolls.
- Selection and targets are separate frames above the cards, and every card is memoised on plain values. A tap therefore only changes the piles involved; `src/app/app.test.tsx` guards this.
- The playing time is shown at the end, not as a running clock, which would refresh the screen every second. Pauses over five minutes count as five minutes.

## Consequences
Every move takes two taps. New table elements must not change piles that are not involved.
