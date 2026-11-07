import { openDB } from "idb";
import { backupSchema, type Saved } from "../features/model";
const db = () =>
  openDB("petfinder-kit", 1, {
    upgrade(d) {
      d.createObjectStore("drafts");
    },
  });
export async function loadDraft() {
  const d = await db();
  const s = await d.get("drafts", "current");
  return s ? backupSchema.parse(s) : null;
}
export async function saveDraft(s: Saved) {
  const d = await db();
  await d.put("drafts", s, "current");
}
export async function deleteDraft() {
  const d = await db();
  await d.clear("drafts");
}
export type DraftCopy = {
  id: string;
  name: string;
  savedAt: string;
  draft: Saved;
};
export async function listDraftCopies(): Promise<DraftCopy[]> {
  const d = await db();
  const tx = d.transaction("drafts", "readonly");
  const keys = await tx.store.getAllKeys();
  const copies = await Promise.all(
    keys
      .filter((key) => typeof key === "string" && key.startsWith("copy:"))
      .map(async (key) => {
        const value = await tx.store.get(key);
        return {
          id: String(key),
          name: String(value.name).slice(0, 80),
          savedAt: String(value.savedAt),
          draft: backupSchema.parse(value.draft),
        };
      }),
  );
  await tx.done;
  return copies.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
export async function saveDraftCopy(s: Saved) {
  const draft = backupSchema.parse(s);
  const d = await db();
  const tx = d.transaction("drafts", "readwrite");
  const keys = await tx.store.getAllKeys();
  if (
    keys.filter((key) => typeof key === "string" && key.startsWith("copy:"))
      .length >= 6
  ) {
    tx.abort();
    // Consume the transaction rejection before reporting the usable message.
    await tx.done.catch(() => {});
    throw new Error(
      "Six saved copies are already stored. Export a backup and remove a copy before saving another.",
    );
  }
  const id = `copy:${crypto.randomUUID()}`;
  await tx.store.put(
    {
      name:
        draft.pet.name ||
        `${draft.pet.notice === "found" ? "Found" : "Untitled"} ${draft.pet.type.toLowerCase()}`,
      savedAt: new Date().toISOString(),
      draft,
    },
    id,
  );
  await tx.done;
}
export async function removeDraftCopy(id: string) {
  if (!id.startsWith("copy:")) throw new Error("Invalid saved draft.");
  const d = await db();
  await d.delete("drafts", id);
}
