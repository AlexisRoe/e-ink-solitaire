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

/** Props of {@link Checkbox}. */
interface CheckboxProps {
  /** Text next to the box. */
  label: string;
  /** Checked state. */
  checked: boolean;
  /** Called with the new state. */
  onChange: (checked: boolean) => void;
}

/** A labelled checkbox. */
export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  return (
    <label className="check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />{" "}
      {label}
    </label>
  );
}

/** Props of {@link RadioGroup}. */
interface RadioGroupProps<Value> {
  /** Name shared by the radio buttons. */
  name: string;
  /** Text in front of the options. */
  legend: string;
  /** The options in display order. */
  options: readonly RadioOption<Value>[];
  /** Chosen value. */
  value: Value;
  /** Called with the newly chosen value. */
  onChange: (value: Value) => void;
  /** Puts the legend on its own line above the options. */
  stacked?: boolean;
}

/** Radio buttons for one choice out of a few. */
export function RadioGroup<Value extends string | number>({
  name,
  legend,
  options,
  value,
  onChange,
  stacked = false,
}: RadioGroupProps<Value>) {
  return (
    <fieldset className={stacked ? "stacked" : undefined}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className={option.picture ? "picture" : undefined}>
          {option.picture}
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />{" "}
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
