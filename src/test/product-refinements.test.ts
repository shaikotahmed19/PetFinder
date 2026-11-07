import { expect, it } from "vitest";
import { caption, contactAction } from "../features/content";
import { fresh, parseBackup, serializeBackup } from "../features/model";
import { searchSteps } from "../features/searchGuidance";
import { posterAdvice } from "../features/posterAdvice";
import { posterWords } from "../features/posterCopy";

it("opens old backups and preserves new output settings on a round trip", () => {
  const old = fresh();
  expect(parseBackup(serializeBackup(old))).toEqual(old);
  const updated = {
    ...old,
    settings: {
      ...old.settings,
      printStyle: "ink" as const,
    },
  };
  expect(parseBackup(serializeBackup(updated))).toEqual(updated);
});
it.each(["lost", "found", "reunited"] as const)(
  "produces English %s captions without leaking unselected contact details",
  (notice) => {
    const p = {
      ...fresh().pet,
      notice,
      name: "Charlie",
      area: "Example Park",
      city: "Example City",
      email: "private@example.com",
      phone: "+8801700000000",
      publishEmail: false,
      publishPhone: true,
    };
    const text = caption(p);
    expect(text).toContain("Charlie");
    expect(text).not.toContain("private@example.com");
    if (notice === "reunited") {
      expect(text).not.toContain(p.phone);
      expect(text).not.toContain(p.area);
      expect(contactAction(p)).toBe("");
    } else expect(text).toContain(p.phone);
    expect(posterWords(p).heading).toMatch(
      /^(MISSING PET|FOUND PET|BACK HOME)$/,
    );
  },
);
it("adapts guidance to the situation and animal, with independent completion IDs", () => {
  const pet = fresh().pet;
  const cat = searchSteps({ ...pet, type: "Cat" });
  expect(cat[0][2]).toContain("cupboards");
  expect(searchSteps({ ...pet, type: "Dog" })[0][2]).toContain("Do not chase");
  const found = searchSteps({ ...pet, notice: "found" });
  const reunited = searchSteps({ ...pet, notice: "reunited" });
  expect(found.some((step) => step[1].includes("claiming ownership"))).toBe(
    true,
  );
  expect(reunited.some((step) => step[1].includes("Remove old"))).toBe(true);
  expect(found.every(([id]) => !cat.some(([other]) => other === id))).toBe(
    true,
  );
  expect(reunited.every(([id]) => !found.some(([other]) => other === id))).toBe(
    true,
  );
});
it("gives actionable photo and text hints without claiming automated pet recognition", () => {
  const s = fresh();
  expect(
    posterAdvice(s.pet, s.settings, { width: 1600, height: 1200 }),
  ).toEqual([]);
  const tips = posterAdvice(
    { ...s.pet, features: "x".repeat(250), additional: "y".repeat(250) },
    { ...s.settings, zoom: 2.5 },
    { width: 320, height: 240 },
  );
  expect(tips).toHaveLength(3);
  expect(tips.join(" ")).toContain("larger original");
});

it.each(["bn", "bilingual"])(
  "discards legacy %s output settings without losing the draft",
  (language) => {
    const saved = fresh();
    saved.pet.name = "Charlie";
    const legacy = {
      ...saved,
      settings: { ...saved.settings, language, printStyle: "ink" },
    };
    const restored = parseBackup(JSON.stringify(legacy));
    expect(restored.pet).toEqual(saved.pet);
    expect(restored.settings).not.toHaveProperty("language");
    expect(restored.settings.printStyle).toBe("ink");
    expect(caption(restored.pet)).toContain("MISSING DOG");
  },
);
