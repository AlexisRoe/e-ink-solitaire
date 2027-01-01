import { Checkbox, Flex, Input, Tabs, Text } from "e-ink-ui-lib";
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
import { Modal } from "./modal.component";
import { RadioGroup, type RadioOption } from "./radio-group.component";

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

  const nextGameNote = <Text>Applies from the next game.</Text>;

  const tabs = [
    {
      id: "classic",
      title: MODE_NAMES.classic,
      content: (
        <>
          <RadioGroup
            legend="Cards turned at once"
            options={numberOptions(DRAW_CHOICES)}
            value={classic.draw}
            onChange={(draw) => editOptions("classic", { draw })}
          />
          <RadioGroup
            legend="Passes through the stock"
            options={numberOptions(PASS_CHOICES, { 0: "Unlimited" })}
            value={classic.passes}
            onChange={(passes) => editOptions("classic", { passes })}
          />
          <Checkbox
            checked={classic.scoring}
            onChange={(scoring) => editOptions("classic", { scoring })}
          >
            Count points
          </Checkbox>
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
            legend="Suits"
            options={numberOptions(SUIT_CHOICES, { 1: "1 (easy)", 2: "2 (medium)", 4: "4 (hard)" })}
            value={spider.suits}
            onChange={(suits) => editOptions("spider", { suits })}
          />
          <Checkbox
            checked={spider.dealOnEmpty}
            onChange={(dealOnEmpty) => editOptions("spider", { dealOnEmpty })}
          >
            Allow dealing a new row while a column is empty
          </Checkbox>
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
            legend="Free cells"
            options={numberOptions(CELL_CHOICES, { 4: "4 (standard)" })}
            value={freecell.cells}
            onChange={(cells) => editOptions("freecell", { cells })}
          />
          <Input
            inputMode="numeric"
            maxLength={DEAL_DIGITS}
            placeholder="random"
            autoComplete="off"
            useClear={false}
            aria-invalid={!isDealValid}
            value={dealText}
            onChange={(text) => setDealText(text.replace(/\D/g, ""))}
          >
            Deal number
          </Input>
          <Text>
            1 to {MAX_DEAL_NUMBER}, for one game; the same deals as in Windows. Empty: random.
          </Text>
          {nextGameNote}
        </>
      ),
    },
    {
      id: "play",
      title: "Gameplay",
      content: (
        <>
          <Checkbox checked={form.hintButton} onChange={(hintButton) => edit({ hintButton })}>
            Show the hint button
          </Checkbox>
          <Checkbox checked={form.hints} onChange={(hints) => edit({ hints })}>
            Show where the selected cards can go
          </Checkbox>
          <Checkbox checked={form.autoMove} onChange={(autoMove) => edit({ autoMove })}>
            Move cards to the foundations by themselves when they are no longer needed
          </Checkbox>
          <Checkbox checked={form.undo} onChange={(undo) => edit({ undo })}>
            Allow undo
          </Checkbox>
        </>
      ),
    },
    {
      id: "display",
      title: "Display",
      content: (
        <>
          <RadioGroup
            legend="Card back"
            options={BACK_OPTIONS}
            value={form.cardBack}
            onChange={(cardBack) => edit({ cardBack })}
          />
          <RadioGroup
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
    <Modal
      title="Settings"
      onClose={onClose}
      main={{
        label: "Save",
        onClick: () => onSave({ ...form, nextDeal: dealNumber }),
        disabled: !isDealValid,
      }}
      other={{ label: "Cancel", onClick: onClose }}
      wide
    >
      <Tabs keepMounted label="Settings groups" defaultId={mode ?? "classic"}>
        {tabs.map(({ id, title }) => (
          <Tabs.Item key={id} id={id}>
            {title}
          </Tabs.Item>
        ))}
        {tabs.map(({ id, content }) => (
          <Tabs.Content key={id} id={id}>
            <Flex column gap="sm">
              {content}
            </Flex>
          </Tabs.Content>
        ))}
      </Tabs>
    </Modal>
  );
}
