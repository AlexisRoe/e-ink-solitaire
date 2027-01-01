import { RadioInput } from "e-ink-ui-lib";
import type { ReactNode } from "react";

/** One option of a {@link RadioGroup}. */
export interface RadioOption<Value> {
  /** Value the option stands for. */
  value: Value;
  /** Text next to the button. */
  label: string;
  /** Picture above the text. */
  picture?: ReactNode;
}

/** Props of {@link RadioGroup}. */
interface RadioGroupProps<Value> {
  /** Text in front of the options, also the accessible name of the group. */
  legend: string;
  /** The options in display order. */
  options: readonly RadioOption<Value>[];
  /** Chosen value. */
  value: Value;
  /** Called with the newly chosen value. */
  onChange: (value: Value) => void;
}

/** Radio buttons for one choice out of a few, with typed values and optional pictures. */
export function RadioGroup<Value extends string | number>({
  legend,
  options,
  value,
  onChange,
}: RadioGroupProps<Value>) {
  /** Passes on the option whose value has this text. */
  const choose = (text: string) => {
    const chosen = options.find((option) => String(option.value) === text);

    if (chosen) onChange(chosen.value);
  };

  return (
    <RadioInput.Group
      label={legend}
      orientation="horizontal"
      value={String(value)}
      onChange={choose}
    >
      {options.map((option) => (
        <RadioInput key={option.value} value={String(option.value)}>
          {option.picture}
          {option.label}
        </RadioInput>
      ))}
    </RadioInput.Group>
  );
}
