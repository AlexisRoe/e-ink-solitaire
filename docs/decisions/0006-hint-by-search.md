# 0006. Hints come from a short search

Date: 2026-12-26 · Status: accepted

## Context
A hint should mark a card that is worth moving, not just any legal move, and the app should say when nothing can be done any more. With an unlimited stock there is nearly always a legal action, so "no legal move" is not a useful test.

## Decision
- `src/engine/hint/hint.utils.ts` searches the positions ahead for progress: a hidden card turned up, a card on a foundation, a card out of the stock (Classic) or a longer run in suit (Spider). Spider deals a row only when nothing else helps. FreeCell prefers ways that keep free cells and empty columns.
- The hint marks only the first card of the way found. It never moves anything and does not show the target.
- The rest of the way is kept while the player follows it. Every way ends on a position with more progress, so hints do not go in circles.
- A won table always has more progress. If every reachable position was checked without progress, the game is therefore lost for certain, and the dialog says so. The search stops after 1500 positions; if it finds nothing until then, the dialog says that it is not sure.

## Consequences
The search runs in the main thread: a few milliseconds on average and under a second at worst on a laptop, longer on a slow tablet. A hint is good, not perfect: following hints can still lose a game.
