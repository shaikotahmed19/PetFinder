import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ThemeControl from "../components/ThemeControl";
import { themeKey } from "../features/theme";
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.theme;
});
function system(dark: boolean) {
  let listener = () => {};
  const media = {
    matches: dark,
    addEventListener: vi.fn((_name: string, fn: () => void) => {
      listener = fn;
    }),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal("matchMedia", () => media);
  return {
    change(value: boolean) {
      act(() => {
        media.matches = value;
        listener();
      });
    },
  };
}
it("automatically follows device appearance changes", () => {
  const device = system(true);
  render(<ThemeControl />);
  expect(document.documentElement.dataset.theme).toBe("dark");
  device.change(false);
  expect(document.documentElement.dataset.theme).toBe("light");
});
it("persists a manual choice and resumes device detection when System is selected", () => {
  const device = system(false);
  render(<ThemeControl />);
  fireEvent.click(screen.getByRole("button", { name: /Appearance:/ }));
  fireEvent.click(
    screen.getByRole("button", { name: /Dark Easy on the eyes/ }),
  );
  expect(localStorage.getItem(themeKey)).toBe("dark");
  device.change(false);
  expect(document.documentElement.dataset.theme).toBe("dark");
  fireEvent.click(screen.getByRole("button", { name: /Appearance:/ }));
  fireEvent.click(
    screen.getByRole("button", { name: /System Follow your device/ }),
  );
  expect(document.documentElement.dataset.theme).toBe("light");
  device.change(true);
  expect(document.documentElement.dataset.theme).toBe("dark");
});
it("restores a saved override on the next visit", () => {
  system(false);
  localStorage.setItem(themeKey, "dark");
  render(<ThemeControl />);
  expect(document.documentElement.dataset.theme).toBe("dark");
});
