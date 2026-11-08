import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import App from "../App";
vi.mock("../lib/storage", () => ({
  loadDraft: vi.fn().mockResolvedValue(null),
  saveDraft: vi.fn().mockResolvedValue(undefined),
  deleteDraft: vi.fn().mockResolvedValue(undefined),
  listDraftCopies: vi.fn().mockResolvedValue([]),
  saveDraftCopy: vi.fn().mockResolvedValue(undefined),
  removeDraftCopy: vi.fn().mockResolvedValue(undefined),
}));
it("opens the maker without registration, reports validation, and checks a search step", async () => {
  window.scrollTo = vi.fn();
  render(<App />);
  fireEvent.click(
    screen.getByRole("link", { name: "Create a pet poster" }),
  );
  await waitFor(() =>
    expect(screen.getByLabelText("Pet name")).not.toBeDisabled(),
  );
  const photoInput = screen.getByLabelText("Pet photo");
  fireEvent.change(photoInput, {
    target: { files: [new File(["example"], "notes.txt", { type: "text/plain" })] },
  });
  await waitFor(() =>
    expect(photoInput).toHaveAccessibleDescription("Choose a JPEG, PNG, or WebP photo."),
  );
  fireEvent.click(
    screen.getByRole("button", { name: /Preview my finished poster/ }),
  );
  await waitFor(() =>
    expect(
      screen.getAllByText("Please fill in this field.").length,
    ).toBeGreaterThan(0),
  );
  fireEvent.click(screen.getAllByRole("link", { name: "Search checklist" })[0]);
  const box = screen.getByRole("checkbox", {
    name: /Start close to the last-seen location/,
  });
  fireEvent.click(box);
  expect(box).toBeChecked();
  expect(screen.getByText("1 of 9 steps completed")).toBeInTheDocument();
});
