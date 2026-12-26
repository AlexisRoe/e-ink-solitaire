import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Dropdown } from "./dropdown.component";
import { Modal } from "./modal.component";

const OPTIONS = ["One", "Two", "Three"].map((label) => ({ value: label, label }));
const onClose = vi.fn();

function Example() {
  const [value, setValue] = useState("One");

  return (
    <Modal title="Example" onClose={onClose}>
      <Dropdown label="Number" options={OPTIONS} value={value} onChange={setValue} />
      <button type="button">Other</button>
    </Modal>
  );
}

const box = () => screen.getByRole("combobox", { name: "Number" });
const list = () => screen.queryByRole("listbox");

beforeEach(() => {
  onClose.mockClear();
  render(<Example />);
});

it("chooses with taps", async () => {
  await userEvent.click(box());
  expect(screen.getByRole("option", { name: "One" })).toHaveAttribute("aria-selected", "true");
  await userEvent.click(screen.getByRole("option", { name: "Three" }));

  expect(box()).toHaveTextContent("Three");
  expect(list()).toBeNull();
});

it("chooses with the keyboard", async () => {
  box().focus();
  await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
  expect(box()).toHaveTextContent("Two");
  expect(list()).toBeNull();
  await userEvent.keyboard("{ArrowDown}{End}{ArrowDown}{ArrowUp}{Home}{ArrowUp} ");
  expect(box()).toHaveTextContent("One");
});

it("closes on Escape without closing the dialog, and when something else is tapped", async () => {
  await userEvent.click(box());
  await userEvent.keyboard("{Escape}");
  expect(list()).toBeNull();
  expect(onClose).not.toHaveBeenCalled();

  await userEvent.click(box());
  await userEvent.click(screen.getByRole("button", { name: "Other" }));
  expect(list()).toBeNull();
  await userEvent.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledOnce();
});
