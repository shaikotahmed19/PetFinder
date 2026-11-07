import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import SavedDrafts from "../components/SavedDrafts";
import { fresh } from "../features/model";
import {
  listDraftCopies,
  removeDraftCopy,
  saveDraftCopy,
} from "../lib/storage";
vi.mock("../lib/storage", () => ({
  listDraftCopies: vi.fn(),
  removeDraftCopy: vi.fn(),
  saveDraftCopy: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("requires an explicit replacement action before changing the editor", async () => {
  const draft = fresh();
  draft.pet.name = "Charlie";
  vi.mocked(listDraftCopies).mockResolvedValue([
    { id: "copy:one", name: "Charlie", savedAt: "2026-11-01T00:00:00Z", draft },
  ]);
  const restore = vi.fn();
  render(<SavedDrafts state={fresh()} disabled={false} onRestore={restore} />);
  fireEvent.click(screen.getByText(/Saved drafts on this device/));
  fireEvent.click(await screen.findByRole("button", { name: "Load copy" }));
  expect(restore).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(restore).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Load copy" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Replace current draft" }),
  );
  expect(restore).toHaveBeenCalledWith(draft);
  expect(removeDraftCopy).not.toHaveBeenCalled();
});
it("reports save failures without replacing or deleting current data", async () => {
  vi.mocked(listDraftCopies).mockResolvedValue([]);
  vi.mocked(saveDraftCopy).mockRejectedValue(new Error("Storage is full."));
  const restore = vi.fn();
  render(<SavedDrafts state={fresh()} disabled={false} onRestore={restore} />);
  fireEvent.click(screen.getByText(/Saved drafts on this device/));
  fireEvent.click(
    screen.getByRole("button", { name: "Save a copy of this draft" }),
  );
  expect(await screen.findByRole("status")).toHaveTextContent(
    "Storage is full.",
  );
  expect(restore).not.toHaveBeenCalled();
  expect(removeDraftCopy).not.toHaveBeenCalled();
});
it("starts a new notice only after confirmation and preserves saved copies", async () => {
  vi.mocked(listDraftCopies).mockResolvedValue([]);
  const restore = vi.fn();
  render(<SavedDrafts state={fresh()} disabled={false} onRestore={restore} />);
  fireEvent.click(screen.getByText(/Saved drafts on this device/));
  fireEvent.click(screen.getByRole("button", { name: "Start another notice" }));
  expect(restore).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Start empty notice" }));
  expect(restore).toHaveBeenCalledWith(
    expect.objectContaining({ photo: null, checked: [] }),
  );
  expect(await screen.findByRole("status")).toHaveTextContent(
    "Your saved copies are kept",
  );
  expect(removeDraftCopy).not.toHaveBeenCalled();
});
