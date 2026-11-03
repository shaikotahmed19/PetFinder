import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import PosterLibrary from "../components/PosterLibrary";
import {
  fresh,
  parseBackup,
  serializeBackup,
  settingsSchema,
  type Pet,
  type Settings,
} from "../features/model";
import { posterDesigns, templateIds } from "../features/posterDesigns";

vi.mock("../components/PosterPreview", () => ({
  default: ({
    settings,
    photo,
    pet,
  }: {
    settings: Settings;
    photo: string;
    pet: Pet;
  }) => (
    <div
      data-testid="design-art"
      data-template={settings.template}
      data-photo={photo}
      data-name={pet.name}
    />
  ),
}));
const proto = HTMLDialogElement.prototype;
const originalShow = Object.getOwnPropertyDescriptor(proto, "showModal");
const originalClose = Object.getOwnPropertyDescriptor(proto, "close");
beforeEach(() => {
  Object.defineProperty(proto, "showModal", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(proto, "close", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false;
    },
  });
});
afterEach(() => {
  cleanup();
  if (originalShow) Object.defineProperty(proto, "showModal", originalShow);
  else Reflect.deleteProperty(proto, "showModal");
  if (originalClose) Object.defineProperty(proto, "close", originalClose);
  else Reflect.deleteProperty(proto, "close");
});
it("offers exactly ten different, backup-compatible designs without changing saved pet data", () => {
  expect(posterDesigns).toHaveLength(10);
  expect(new Set(posterDesigns.map((d) => d.id)).size).toBe(10);
  expect(posterDesigns.map((d) => d.id)).toEqual([...templateIds]);
  const state = fresh();
  state.pet.name = "Milo";
  state.settings.zoom = 2;
  state.settings.rotation = 90;
  for (const template of templateIds) {
    const next = { ...state, settings: { ...state.settings, template } };
    expect(parseBackup(serializeBackup(next))).toEqual(next);
  }
  expect(
    settingsSchema.safeParse({ ...state.settings, template: "unknown" })
      .success,
  ).toBe(false);
});
it("previews ten designs with the same photo and applies only the chosen template", () => {
  const state = fresh();
  const pet = { ...state.pet, name: "Milo", area: "Example Park" };
  const photo = "data:image/jpeg;base64,dGVzdA==";
  const onSelect = vi.fn();
  render(
    <PosterLibrary
      pet={pet}
      photo={photo}
      settings={state.settings}
      onSelect={onSelect}
    />,
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Explore poster designs" }),
  );
  const dialog = screen.getByRole("dialog");
  expect(
    within(dialog).getAllByRole("button", { name: /^Preview / }),
  ).toHaveLength(10);
  expect(
    within(dialog)
      .getAllByTestId("design-art")
      .every((el) => el.dataset.photo === photo && el.dataset.name === "Milo"),
  ).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Preview Golden hour" }));
  expect(onSelect).not.toHaveBeenCalled();
  expect(
    screen.getByRole("button", { name: "Preview Golden hour" }),
  ).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Use this design" }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith("golden-hour");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(pet.area).toBe("Example Park");
});
it("cancels without applying a design and restores page scrolling", () => {
  const state = fresh();
  const onSelect = vi.fn();
  render(
    <PosterLibrary
      pet={state.pet}
      photo={null}
      settings={state.settings}
      onSelect={onSelect}
    />,
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Explore poster designs" }),
  );
  expect(document.body.style.overflow).toBe("hidden");
  fireEvent.click(screen.getByRole("button", { name: "Preview Little heart" }));
  fireEvent(
    screen.getByRole("dialog"),
    new Event("cancel", { cancelable: true }),
  );
  expect(onSelect).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.body.style.overflow).toBe("");
});
it("does not allow opening while a draft is loading or exporting", () => {
  const state = fresh();
  render(
    <PosterLibrary
      pet={state.pet}
      photo={null}
      settings={state.settings}
      onSelect={vi.fn()}
      disabled
    />,
  );
  expect(
    screen.getByRole("button", { name: "Explore poster designs" }),
  ).toBeDisabled();
});
it("keeps keyboard navigation inside the popup", () => {
  const state = fresh();
  render(
    <PosterLibrary
      pet={state.pet}
      photo={null}
      settings={state.settings}
      onSelect={vi.fn()}
    />,
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Explore poster designs" }),
  );
  const first = screen.getByRole("button", { name: "Close poster library" });
  const last = screen.getByRole("button", { name: "Use this design" });
  last.focus();
  fireEvent.keyDown(last, { key: "Tab" });
  expect(first).toHaveFocus();
  fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
  expect(last).toHaveFocus();
});
