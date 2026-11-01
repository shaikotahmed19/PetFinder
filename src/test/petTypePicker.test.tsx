import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { afterEach, expect, it } from "vitest";
import PetTypePicker from "../components/PetTypePicker";
import { emptyPet, type Pet } from "../features/model";

afterEach(cleanup);
function Picker() {
  const form = useForm<Pet>({ defaultValues: emptyPet });
  return <PetTypePicker form={form} />;
}
it("filters pet types, selects a match and restores trigger focus", () => {
  render(<Picker />);
  fireEvent.click(screen.getByRole("button", { name: "Pet type Dog" }));
  const search = screen.getByRole("searchbox", { name: "Search pet types" });
  expect(search).toHaveFocus();
  fireEvent.change(search, { target: { value: "GUINEA" } });
  expect(screen.queryByRole("button", { name: "Cat" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Guinea pig" }));
  expect(
    screen.getByRole("button", { name: "Pet type Guinea pig" }),
  ).toHaveFocus();
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
});
it("keeps the panel open on padding clicks and supports empty results and Escape", () => {
  render(<Picker />);
  fireEvent.click(screen.getByRole("button", { name: "Pet type Dog" }));
  const search = screen.getByRole("searchbox", { name: "Search pet types" });
  fireEvent.pointerDown(screen.getByRole("group", { name: "Choose pet type" }));
  expect(search).toBeInTheDocument();
  fireEvent.change(search, { target: { value: "no-such-pet" } });
  expect(screen.getByRole("status")).toHaveTextContent("No matches");
  fireEvent.keyDown(search, { key: "Escape" });
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
});
