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
