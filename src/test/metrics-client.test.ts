import { expect, it } from "vitest";
import { downloadKind } from "../features/metrics";
it("counts only poster and social image downloads, never backups", () => {
  expect(downloadKind("petfinder-kit-backup.json")).toBeNull();
  expect(downloadKind("missing-pet-poster.pdf")).toBe("pdf");
  expect(downloadKind("missing-pet-poster.png")).toBe("poster");
  expect(downloadKind("missing-pet-square.png")).toBe("square");
  expect(downloadKind("missing-pet-story.png")).toBe("story");
});
