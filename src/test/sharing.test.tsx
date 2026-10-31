import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SharePanel, { textShareLink } from "../components/SharePanel";
import { fresh } from "../features/model";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it("encodes caption text as a single parameter for each supported text destination", () => {
  const text = "Missing & found?\nCall +1 555 #pet";
  expect(
    new URL(textShareLink("whatsapp", text)).searchParams.get("text"),
  ).toBe(text);
  expect(new URL(textShareLink("x", text)).searchParams.get("text")).toBe(text);
  expect(new URL(textShareLink("email", text)).searchParams.get("body")).toBe(
    text,
  );
});
it("does not open a social site before the public contact details are valid", () => {
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  const invalid = vi.fn();
  const s = fresh();
  render(
    <SharePanel
      pet={s.pet}
      photo={null}
      settings={s.settings}
      onInvalid={invalid}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /^WhatsApp$/ }));
  expect(invalid).toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
  expect(screen.getByRole("status")).toHaveTextContent(
    "Complete the pet details",
  );
});
