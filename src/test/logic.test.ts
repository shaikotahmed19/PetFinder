import { describe, it, expect } from "vitest";
import {
  petSchema,
  fresh,
  parseBackup,
  serializeBackup,
} from "../features/model";
import {
  posterData,
  caption,
  contactAction,
  toggleChecked,
} from "../features/content";
const valid = {
  ...fresh().pet,
  name: "Charlie",
  color: "Brown",
  features: "White paws",
  area: "Riverside",
  city: "Portland",
  date: "2026-01-01",
  email: "owner@example.com",
};
describe("public poster validation", () => {
  it("accepts a valid selected email", () =>
    expect(petSchema.safeParse(valid).success).toBe(true));
  it("requires a published contact", () =>
    expect(petSchema.safeParse({ ...valid, publishEmail: false }).success).toBe(
      false,
    ));
  it("rejects invalid phone and email", () => {
    expect(petSchema.safeParse({ ...valid, email: "bad" }).success).toBe(false);
    expect(petSchema.safeParse({ ...valid, phone: "123" }).success).toBe(false);
  });
  it("requires preferred method to be selected", () =>
    expect(petSchema.safeParse({ ...valid, preferred: "phone" }).success).toBe(
      false,
    ));
  it("bounds long names and locations", () => {
    expect(
      petSchema.safeParse({ ...valid, name: "x".repeat(61) }).success,
    ).toBe(false);
    expect(
      petSchema.safeParse({ ...valid, area: "x".repeat(121) }).success,
    ).toBe(false);
  });
  it("rejects missing and future dates", () => {
    expect(petSchema.safeParse({ ...valid, date: "" }).success).toBe(false);
    expect(petSchema.safeParse({ ...valid, date: "2999-01-01" }).success).toBe(
      false,
    );
  });
});
describe("public content", () => {
  it("excludes hidden contacts everywhere", () => {
    const p = {
      ...valid,
      phone: "+1 555 123 4567",
      contactName: "PRIVATE",
      publishName: false,
      publishPhone: false,
    };
    expect(posterData(p).contacts).toEqual(["owner@example.com"]);
    expect(caption(p)).not.toContain("555");
    expect(caption(p)).not.toContain("PRIVATE");
    expect(contactAction(p)).toContain("mailto:owner@example.com");
  });
  it("includes required caption details", () => {
    const c = caption(valid);
    for (const text of [
      "Charlie",
      "Riverside",
      "Portland",
      "January 1, 2026",
      "White paws",
      "owner@example.com",
    ])
      expect(c).toContain(text);
  });
  it("produces a real selected telephone action", () =>
    expect(
      contactAction({
        ...valid,
        preferred: "phone",
        publishPhone: true,
        phone: "+1 (555) 123-4567",
      }),
    ).toBe("tel:+15551234567"));
});
describe("checklist and backup", () => {
  it("toggles independently", () => {
    expect(toggleChecked(["nearby"], "vets")).toEqual(["nearby", "vets"]);
    expect(toggleChecked(["nearby", "vets"], "nearby")).toEqual(["vets"]);
  });
  it("round trips a draft", () => {
    const s = {
      ...fresh(),
      pet: valid,
      checked: ["nearby"],
      sightings: "Seen near park",
    };
    expect(parseBackup(serializeBackup(s))).toEqual(s);
  });
  it("rejects malformed or unsafe backups", () => {
    expect(() => parseBackup("{}")).toThrow();
    expect(() =>
      parseBackup(
        JSON.stringify({ ...fresh(), photo: "https://example.com/a.jpg" }),
      ),
    ).toThrow();
    expect(() =>
      parseBackup(
        JSON.stringify({
          ...fresh(),
          settings: { ...fresh().settings, zoom: 99 },
        }),
      ),
    ).toThrow();
    expect(() => parseBackup("{broken")).toThrow();
  });
});
it("rejects impossible calendar dates and invalid times in restored drafts", () => {
  for (const pet of [
    { date: "2026-02-31" },
    { date: "not-a-date" },
    { time: "99:99" },
    { time: "12:60" },
  ])
    expect(() =>
      parseBackup(
        JSON.stringify({ ...fresh(), pet: { ...fresh().pet, ...pet } }),
      ),
    ).toThrow(/invalid or incompatible/);
  expect(
    parseBackup(
      JSON.stringify({ ...fresh(), pet: { ...fresh().pet, time: "23:59" } }),
    ).pet.time,
  ).toBe("23:59");
});
