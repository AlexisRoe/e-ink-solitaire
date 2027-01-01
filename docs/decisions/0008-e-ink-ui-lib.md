# 0008. Controls and fonts from e-ink-ui-lib

Date: 2027-01-01 · Status: accepted · Replaces "no UI library" of ADR 0001

## Context
[e-ink-ui-lib](https://github.com/AlexisRoe/e-ink-ui-lib) is the author's component library for e-ink tablets, already used by the sister projects. Solitaire had its own buttons, form fields, dropdown, tabs, tables and dialogs.

## Decision
`e-ink-ui-lib` is a dependency, pinned exactly. Everything outside the card table is built from it and has its look; our CSS only adjusts the layout.

| Part | From the library |
| --- | --- |
| Screens | `Page`, `Grid`, `Card`, `Flex`, `Title`, `Text`, `List`, `Link` |
| Dialogs | `Modal` and its footer buttons, in the wrapper `Modal` with one main and one other action |
| Controls | `Button`, `Tabs`, `Select`, `Checkbox`, `Input`, `RadioInput`, the last in the typed wrapper `RadioGroup` |
| Data | `Table`, `Description`, `State.Empty` |
| Behaviour | `useStableCallback`, `useEventListener`, `useDebounce`, `scheduleUpdateChecks` |

- **Fonts:** the library's fonts replace Atkinson Hyperlegible: Inter for text and cards, JetBrains Mono for figures. They come from `@fontsource/inter` and `@fontsource/jetbrains-mono` (latin, woff2, 91 kB together), because the library ships complete TTF files of 2 MB.
- **Styles:** `src/styles/eink-ui-lib.css` imports the stylesheets of the used components only. The library's `style.css` would bring those TTF files and a reset without focus outlines.
- **Theme:** the library has no dark theme, so its colour tokens are set from ours.
- **Minimum age:** the library is exempt from the 7-day cooldown for new versions, permanently. It has the same author and is published with provenance. All other packages keep the cooldown.

The card table, cards and suits stay our own: they are the game itself and tuned for few refreshes (ADR 0005).

## Consequences
- Fixes to controls arrive with library updates. An update needs a look at the dialogs, because `app.css` adjusts `.eink-` classes.
- The app gets larger, mostly through the icon registry every library button brings along, and the second font.
- The dropdown has no arrow keys: Tab moves through its options, Enter chooses. Figures and build information are no longer description lists for screen readers.
