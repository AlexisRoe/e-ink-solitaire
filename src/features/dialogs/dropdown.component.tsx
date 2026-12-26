import { useId } from "react";
import { INK } from "@/styles/theme.constants";
import { useDropdown } from "./dropdown.hook";

/** One option of a {@link Dropdown}. */
export interface DropdownOption<Value> {
  /** Value the option stands for. */
  value: Value;
  /** Text of the option. */
  label: string;
}

/** Props of {@link Dropdown}. */
interface DropdownProps<Value> {
  /** Accessible name. */
  label: string;
  /** The options in display order. */
  options: readonly DropdownOption<Value>[];
  /** Chosen value. */
  value: Value;
  /** Called with the newly chosen value. */
  onChange: (value: Value) => void;
}

/** Choice of one option from a list that opens below, in the look of the app. */
export function Dropdown<Value extends string>({
  label,
  options,
  value,
  onChange,
}: DropdownProps<Value>) {
  const id = useId();
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const { open, highlighted, toggle, close, choose, onKeyDown } = useDropdown(
    options.length,
    selected,
    (index) => {
      const option = options[index];

      if (option) onChange(option.value);
    },
  );

  return (
    <div className="dropdown">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${highlighted}` : undefined}
        onClick={toggle}
        onKeyDown={onKeyDown}
        onBlur={close}
      >
        {options[selected]?.label}
        <svg viewBox="0 0 16 10" aria-hidden="true">
          <path
            d={open ? "M2,8l6,-6l6,6" : "M2,2l6,6l6,-6"}
            fill="none"
            stroke={INK}
            strokeWidth="2.5"
          />
        </svg>
      </button>
      {open && (
        <div className="options" role="listbox" id={`${id}-list`} aria-label={label}>
          {options.map((option, index) => (
            <button
              key={option.value}
              type="button"
              role="option"
              id={`${id}-${index}`}
              tabIndex={-1}
              aria-selected={index === selected}
              className={index === highlighted ? "highlighted" : undefined}
              // Keeps the focus on the button, whose blur would close the list before the click.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
