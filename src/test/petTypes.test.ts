import { expect, it } from "vitest";
import { petTypes } from "../features/petTypes";
import {
  draftSchema,
  fresh,
  parseBackup,
  serializeBackup,
} from "../features/model";
import { caption } from "../features/content";

it("accepts every pet type and preserves it through a backup round trip", () => {
  for (const type of petTypes) {
    const saved = fresh();
    saved.pet.type = type;
    expect(draftSchema.safeParse(saved.pet).success).toBe(true);
    expect(parseBackup(serializeBackup(saved)).pet.type).toBe(type);
  }
  expect(new Set(petTypes).size).toBe(petTypes.length);
  expect(
    draftSchema.safeParse({ ...fresh().pet, type: "invalid" }).success,
  ).toBe(false);
});

it("keeps multiword pet names in a single social hashtag", () => {
  const pet = { ...fresh().pet, type: "Guinea pig" as const };
  expect(caption(pet)).toContain("MISSING GUINEA PIG:");
  expect(caption(pet)).toContain("#LostGuineapig");
});
