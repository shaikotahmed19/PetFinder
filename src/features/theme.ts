import { useEffect, useState } from "react";
export type ThemePreference = "system" | "light" | "dark";
export const themeKey = "petfinder-kit-theme";
export function readTheme(): ThemePreference {
  try {
    const saved = localStorage.getItem(themeKey);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}
export function resolveTheme(preference: ThemePreference, systemDark: boolean) {
  return preference === "system" ? (systemDark ? "dark" : "light") : preference;
}
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readTheme);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const apply = () => {
      const theme = resolveTheme(preference, media?.matches ?? false);
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", theme === "dark" ? "#222826" : "#fbfaf6");
    };
    apply();
    media?.addEventListener("change", apply);
    return () => media?.removeEventListener("change", apply);
  }, [preference]);
  const choose = (next: ThemePreference) => {
    setPreference(next);
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      /* The selection still works for this visit when storage is unavailable. */
    }
  };
  return { preference, choose };
}
