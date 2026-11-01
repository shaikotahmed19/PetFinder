import { expect, it } from "vitest";
import { unzipSync, strFromU8 } from "fflate";
import { emptyPet, petSchema, draftSchema } from "../features/model";
import { caption, contactAction, posterData } from "../features/content";
import { packKit } from "../lib/kit";

const essentials = {
  ...emptyPet,
  name: "Charlie",
  date: "2026-01-01",
  area: "Park",
  city: "Example",
  country: "United States",
  email: "owner@example.com",
};
it("accepts quick-create essentials without optional identifying details", () => {
  expect(petSchema.safeParse(essentials).success).toBe(true);
  expect(petSchema.safeParse({ ...essentials, email: "" }).success).toBe(false);
  expect(petSchema.safeParse({ ...essentials, name: "" }).success).toBe(false);
});
it("allows an unnamed found pet while still requiring a public contact", () => {
  const found = { ...essentials, notice: "found" as const, name: "" };
  expect(petSchema.safeParse(found).success).toBe(true);
  expect(petSchema.safeParse({ ...found, email: "" }).success).toBe(false);
  expect(caption(found)).toContain("FOUND DOG");
  expect(caption(found)).toContain("proof of ownership");
  expect(caption(found)).not.toContain("If you see ,");
});
it("keeps old contact details and location out of reunited content", () => {
  const reunited = {
    ...essentials,
    notice: "reunited" as const,
    email: "invalid",
    phone: "bad",
    date: "2999-01-01",
  };
  expect(petSchema.safeParse(reunited).success).toBe(true);
  expect(posterData(reunited).contacts).toEqual([]);
  expect(contactAction(reunited)).toBe("");
  expect(caption(reunited)).toContain("back home");
  expect(caption(reunited)).not.toContain("invalid");
  expect(caption(reunited)).not.toContain("Example");
});
it("accepts legacy drafts with no notice type", () => {
  const legacy = { ...essentials };
  delete legacy.notice;
  expect(draftSchema.safeParse(legacy).success).toBe(true);
  expect(caption(legacy)).toContain("MISSING DOG");
});
it("creates a readable ZIP with exact file bytes and UTF-8 caption", () => {
  const files = {
    "poster.pdf": new Uint8Array([1, 2]),
    "poster.png": new Uint8Array([3]),
    "square.png": new Uint8Array([4]),
    "story.png": new Uint8Array([5]),
  };
  const unzipped = unzipSync(packKit(files, "Charlie is home! ধন্যবাদ"));
  expect(Object.keys(unzipped).sort()).toEqual([
    "READ-ME.txt",
    "caption.txt",
    "poster.pdf",
    "poster.png",
    "square.png",
    "story.png",
  ]);
  expect(unzipped["poster.pdf"]).toEqual(files["poster.pdf"]);
  expect(strFromU8(unzipped["caption.txt"])).toBe("Charlie is home! ধন্যবাদ");
});
