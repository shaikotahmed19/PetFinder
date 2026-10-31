import { expect, it } from "vitest";
import { detectCountry } from "../features/country";
it("uses a specific device time zone ahead of a generic browser language region", () => {
  expect(detectCountry("Asia/Dhaka", ["en-US"])?.code).toBe("BD");
});
it("falls back to an explicit locale region when the time zone has no country", () => {
  expect(detectCountry("Etc/UTC", ["en-GB"])?.code).toBe("GB");
});
it("does not invent a country when the available settings are ambiguous", () => {
  expect(detectCountry("Etc/UTC", ["en"])).toBeNull();
});
