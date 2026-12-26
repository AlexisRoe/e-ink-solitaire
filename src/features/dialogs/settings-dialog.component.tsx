import { useState } from "react";
import { BUILD_INFO, type BuildInfo } from "@/config/build-info.config";
import { MAX_DEAL_NUMBER } from "@/engine/freecell/windows-deal.utils";
import {
  CELL_CHOICES,
  DRAW_CHOICES,
  MODE_NAMES,
  PASS_CHOICES,
  SUIT_CHOICES,
} from "@/engine/options.constants";
import type { GameMode, OptionsByMode } from "@/engine/options.types";
import { CardBackArt } from "@/features/cards/card-back.component";
import { CARD_BACK_NAMES, CARD_BACKS } from "@/features/cards/card-back.constants";
import type { SettingsData, Theme } from "@/stores/settings.store";
import { AboutInfo } from "./about-info.component";
import { Checkbox, RadioGroup, type RadioOption } from "./form-fields.component";
import { Modal } from "./modal.component";
import { type Tab, Tabs } from "./tabs.component";

/** Most digits of a deal number. */
const DEAL_DIGITS = String(MAX_DEAL_NUMBER).length;

/** Theme choices. */
const THEME_OPTIONS: readonly RadioOption<Theme>[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/** Card back choices with a preview of each pattern. */
const BACK_OPTIONS = CARD_BACKS.map((back) => ({
  value: back,
  label: CARD_BACK_NAMES[back],
  picture: (
    <svg viewBox="0 0 100 140" aria-hidden="true">
      <CardBackArt back={back} />
    </svg>
  ),
}));

/** Radio options from numbers, with `texts` in place of the plain number where given. */
function numberOptions<Value extends number>(
  choices: readonly Value[],
  texts: Readonly<Record<number, string>> = {},
): RadioOption<Value>[] {
  return choices.map((value) => ({ value, label: texts[value] ?? String(value) }));
}

/** Props of {@link SettingsDialog}. */
interface SettingsDialogProps {
  /** Current settings, the starting values of the form. */
  settings: SettingsData;
  /** Opens with the rules of this game, or with the first tab. */
  mode: GameMode | null;
  /** Saves the edited settings. */
  onSave: (data: Partial<SettingsData>) => void;
  /** Closes without saving. */
  onClose: () => void;
  /** Build shown on the About tab (injectable for tests). */
  buildInfo?: BuildInfo;
}

/** Rules of each game, play options, card back, theme and build information in tabs. */
export function SettingsDialog({
  settings,
  mode,
  onSave,
  onClose,
  buildInfo = BUILD_INFO,
}: SettingsDialogProps) {
  const [form, setForm] = useState(() => ({
    options: settings.options,
    undo: settings.undo,
    autoMove: settings.autoMove,
    hintButton: settings.hintButton,
    hints: settings.hints,
    cardBack: settings.cardBack,
    theme: settings.theme,
  }));
  const [dealText, setDealText] = useState(String(settings.nextDeal ?? ""));
  const { classic, spider, freecell } = form.options;
  const dealNumber = dealText === "" ? null : Number(dealText);
  const isDealValid = dealNumber === null || (dealNumber >= 1 && dealNumber <= MAX_DEAL_NUMBER);

  /** Changes some form fields. */
  const edit = (patch: Partial<typeof form>) => setForm((current) => ({ ...current, ...patch }));

  /** Changes some rule settings of one game. */
  const editOptions = <Mode extends GameMode>(game: Mode, patch: Partial<OptionsByMode[Mode]>) =>
    setForm((current) => ({
      ...current,
      options: { ...current.options, [game]: { ...current.options[game], ...patch } },
    }));

  const nextGameNote = <p className="hint">Applies from the next game.</p>;

  const tabs: readonly Tab[] = [
    {
      id: "classic",
      title: MODE_NAMES.classic,
      content: (
        <>
          <RadioGroup
            name="classic-draw"
            legend="Cards turned at once"
            options={numberOptions(DRAW_CHOICES)}
            value={classic.draw}
            onChange={(draw) => editOptions("classic", { draw })}
          />
          <RadioGroup
            name="classic-passes"
            legend="Passes through the stock"
            options={numberOptions(PASS_CHOICES, { 0: "Unlimited" })}
            value={classic.passes}
            onChange={(passes) => editOptions("classic", { passes })}
          />
          <Checkbox
            label="Count points"
            checked={classic.scoring}
            onChange={(scoring) => editOptions("classic", { scoring })}
          />
          {nextGameNote}
        </>
      ),
    },
    {
      id: "spider",
      title: MODE_NAMES.spider,
      content: (
        <>
          <RadioGroup
            name="spider-suits"
            legend="Suits"
            options={numberOptions(SUIT_CHOICES, { 1: "1 (easy)", 2: "2 (medium)", 4: "4 (hard)" })}
            value={spider.suits}
            onChange={(suits) => editOptions("spider", { suits })}
          />
          <Checkbox
            label="Allow dealing a new row while a column is empty"
            checked={spider.dealOnEmpty}
            onChange={(dealOnEmpty) => editOptions("spider", { dealOnEmpty })}
          />
          {nextGameNote}
        </>
      ),
    },
    {
      id: "freecell",
      title: MODE_NAMES.freecell,
      content: (
        <>
          <RadioGroup
            name="freecell-cells"
            legend="Free cells"
            options={numberOptions(CELL_CHOICES, { 4: "4 (standard)" })}
            value={freecell.cells}
            onChange={(cells) => editOptions("freecell", { cells })}
          />
          <label>
            Deal number
            <input
              type="text"
              className="deal"
              inputMode="numeric"
              maxLength={DEAL_DIGITS}
              size={DEAL_DIGITS}
              placeholder="random"
              autoComplete="off"
              aria-invalid={!isDealValid}
              value={dealText}
              onChange={(event) => setDealText(event.target.value.replace(/\D/g, ""))}
            />
            <small>
              1 to {MAX_DEAL_NUMBER}, for one game; the same deals as in Windows. Empty: random.
            </small>
          </label>
          {nextGameNote}
        </>
      ),
    },
    {
      id: "play",
      title: "Gameplay",
      content: (
        <>
          <Checkbox
            label="Show the hint button"
            checked={form.hintButton}
            onChange={(hintButton) => edit({ hintButton })}
          />
          <Checkbox
            label="Show where the selected cards can go"
            checked={form.hints}
            onChange={(hints) => edit({ hints })}
          />
          <Checkbox
            label="Move cards to the foundations by themselves when they are no longer needed"
            checked={form.autoMove}
            onChange={(autoMove) => edit({ autoMove })}
          />
          <Checkbox label="Allow undo" checked={form.undo} onChange={(undo) => edit({ undo })} />
        </>
      ),
    },
    {
      id: "display",
      title: "Display",
      content: (
        <>
          <RadioGroup
            name="card-back"
            legend="Card back"
            options={BACK_OPTIONS}
            value={form.cardBack}
            onChange={(cardBack) => edit({ cardBack })}
            stacked
          />
          <RadioGroup
            name="theme"
            legend="Theme"
            options={THEME_OPTIONS}
            value={form.theme}
            onChange={(theme) => edit({ theme })}
          />
        </>
      ),
    },
    { id: "about", title: "About", content: <AboutInfo info={buildInfo} /> },
  ];

  return (
    <Modal title="Settings" onClose={onClose} wide list>
      <Tabs label="Settings groups" tabs={tabs} initialId={mode ?? undefined} />
      <div className="row">
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="pri"
          disabled={!isDealValid}
          onClick={() => onSave({ ...form, nextDeal: dealNumber })}
        >
          Save
        </button>
      </div>
    </Modal>
  );
}
