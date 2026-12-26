# 0002. A game is stored as its deck and its list of actions

Date: 2026-12-26 · Status: accepted

## Context
A game must survive closing the app, undo must go back to the first move, and stored data is untrusted. Storing every table would be large; storing only the current one would make undo and validation hard.

## Decision
- The three games implement one pure `Rules` interface (`src/engine/table.types.ts`): `start`, `apply`, `canPick`, `isWon`, `autoAction`.
- A stored game consists of mode, options, shuffled deck and all actions. The table is always the result of replaying them.
- Undo drops the last action of the player with the automatic moves after it, and replays the rest.
- Loading checks the shape, the completeness of the deck and, by replaying, the legality of every action. Anything else drops the game.
- FreeCell always uses the numbered Windows deals 1–32000. Random deals leave out 11982, the only one without a solution.

## Consequences
Save files are small and cannot describe an impossible table. A change to the rules or to the automatic moves can make stored games invalid; such a change needs a new storage key or a migration. Undo also takes back points and the move count.
