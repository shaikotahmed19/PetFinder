import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
afterEach(cleanup);
import { render, screen, fireEvent } from "@testing-library/react";
import { it, expect } from "vitest";
import { useForm } from "react-hook-form";
import LocationPickers from "../components/LocationPickers";
import { fresh, type Pet } from "../features/model";
function Fixture() {
  const form = useForm<Pet>({ defaultValues: fresh().pet });
  return (
    <>
      <LocationPickers form={form} kind="date" />
      <input aria-label="Next field" />
    </>
  );
}
it("dismisses the calendar on outside pointer input without stealing focus", () => {
  const { container } = render(<Fixture />);
  const picker = container.querySelector("details")!;
  picker.open = true;
  const next = screen.getByLabelText("Next field");
  next.focus();
  fireEvent.pointerDown(next);
  expect(picker.open).toBe(false);
  expect(next).toHaveFocus();
});
it("dismisses the calendar when keyboard focus leaves it", () => {
  const { container } = render(<Fixture />);
  const picker = container.querySelector("details")!;
  picker.open = true;
  fireEvent.blur(picker, {
    relatedTarget: screen.getByLabelText("Next field"),
  });
  expect(picker.open).toBe(false);
});
it("keeps the picker open when clicking non-focusable content or its scrollbar", () => {
  const { container } = render(<Fixture />);
  const picker = container.querySelector("details")!;
  picker.open = true;
  fireEvent.pointerDown(picker);
  fireEvent.blur(picker, { relatedTarget: null });
  expect(picker.open).toBe(true);
});
