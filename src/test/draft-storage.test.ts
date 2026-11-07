import { beforeEach, expect, it, vi } from "vitest";
import { fresh } from "../features/model";
import {
  listDraftCopies,
  loadDraft,
  removeDraftCopy,
  saveDraft,
  saveDraftCopy,
} from "../lib/storage";
const memory = vi.hoisted(() => new Map<string, unknown>());
vi.mock("idb", () => ({
  openDB: async () => ({
    get: async (_store: string, key: string) => memory.get(key),
    put: async (_store: string, value: unknown, key: string) => {
      memory.set(key, value);
    },
    delete: async (_store: string, key: string) => {
      memory.delete(key);
    },
    transaction: () => ({
      store: {
        getAllKeys: async () => [...memory.keys()],
        get: async (key: string) => memory.get(key),
        put: async (value: unknown, key: string) => {
          memory.set(key, value);
        },
      },
      done: Promise.resolve(),
      abort: vi.fn(),
    }),
  }),
}));
beforeEach(() => memory.clear());
it("keeps copies separate from the autosaved editor, preserves output preferences and caps storage at six", async () => {
  const original = fresh();
  await saveDraft(original);
  const copy = {
    ...original,
    pet: { ...original.pet, name: "Charlie" },
    settings: {
      ...original.settings,
      printStyle: "ink" as const,
    },
  };
  for (let i = 0; i < 6; i++) await saveDraftCopy(copy);
  expect(await listDraftCopies()).toHaveLength(6);
  expect((await listDraftCopies())[0].draft.settings.printStyle).toBe("ink");
  await expect(saveDraftCopy(copy)).rejects.toThrow("Six saved copies");
  expect(await loadDraft()).toEqual(original);
  const first = (await listDraftCopies())[0];
  await removeDraftCopy(first.id);
  expect(await listDraftCopies()).toHaveLength(5);
  expect(await loadDraft()).toEqual(original);
  await expect(removeDraftCopy("current")).rejects.toThrow(
    "Invalid saved draft",
  );
});
