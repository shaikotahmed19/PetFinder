import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import SharePanel from "../components/SharePanel";
import { fresh } from "../features/model";
import { download } from "../lib/image";

vi.mock("../lib/export", () => ({
  renderPoster: vi.fn(async () => ({
    toBlob: (callback: BlobCallback) =>
      callback(new Blob(["image"], { type: "image/png" })),
  })),
}));
vi.mock("../lib/image", () => ({ download: vi.fn() }));
const state = fresh();
const pet = {
  ...state.pet,
  name: "Charlie",
  date: "2026-01-01",
  area: "Park",
  city: "Example",
  country: "United States",
  email: "owner@example.com",
};
let share: ReturnType<typeof vi.fn>;
let copy: ReturnType<typeof vi.fn>;
beforeEach(() => {
  share = vi.fn().mockResolvedValue(undefined);
  copy = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", {
    share,
    canShare: vi.fn(() => true),
    clipboard: { writeText: copy },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
async function ready() {
  render(
    <SharePanel
      pet={pet}
      photo="local-photo"
      settings={state.settings}
      onInvalid={vi.fn()}
    />,
  );
  await screen.findByRole("button", { name: "Save image" });
}
it.each(["WhatsApp", "Facebook", "Instagram", "X", "Email", "More apps"])(
  "includes the PNG and caption when sharing with %s",
  async (target) => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    await ready();
    fireEvent.click(screen.getByRole("button", { name: target }));
    expect(share).toHaveBeenCalledTimes(1);
    const payload = share.mock.calls[0][0];
    expect(payload.files).toHaveLength(1);
    expect(payload.files[0].type).toBe("image/png");
    expect(payload.text).toContain("Charlie");
    expect(open).not.toHaveBeenCalled();
    expect(download).not.toHaveBeenCalled();
  },
);
it.each(["WhatsApp", "Facebook", "Instagram", "X", "Email"])(
  "provides an image and explicit manual steps for %s without file sharing",
  async (target) => {
    navigator.canShare = vi.fn(() => false);
    await ready();
    fireEvent.click(screen.getByRole("button", { name: target }));
    expect(share).not.toHaveBeenCalled();
    expect(download).toHaveBeenCalledTimes(1);
    expect(copy).toHaveBeenCalledWith(expect.stringContaining("Charlie"));
    expect(
      screen.getByRole("link", { name: `Open ${target}` }),
    ).toHaveAttribute("href");
    expect(await screen.findByRole("status")).toHaveTextContent("Image saved");
    expect(screen.getByText(/Attach the downloaded image/)).toBeInTheDocument();
  },
);
it("does not download or launch another app when sharing is cancelled", async () => {
  share.mockRejectedValue(new DOMException("Cancelled", "AbortError"));
  await ready();
  fireEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  await act(async () => {
    await Promise.resolve();
  });
  expect(download).not.toHaveBeenCalled();
  expect(
    screen.queryByRole("link", { name: "Open WhatsApp" }),
  ).not.toBeInTheDocument();
});
it("uses the new image format rather than a stale prepared file", async () => {
  await ready();
  fireEvent.change(screen.getByLabelText("Image format"), {
    target: { value: "story" },
  });
  fireEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  expect(share).not.toHaveBeenCalled();
  await screen.findByRole("button", { name: "Save image" });
  fireEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  expect(share.mock.calls[0][0].files[0].name).toMatch(/story\.png$/);
});
it("keeps caption-only sharing available explicitly", async () => {
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  await ready();
  fireEvent.change(screen.getByLabelText("Share content"), {
    target: { value: "text" },
  });
  fireEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
  expect(open).toHaveBeenCalledWith(
    expect.stringContaining("https://wa.me/?text="),
    "_blank",
    "noopener,noreferrer",
  );
  expect(share).not.toHaveBeenCalled();
});
it("offers a fallback without falsely claiming the clipboard succeeded", async () => {
  navigator.canShare = vi.fn(() => false);
  copy.mockRejectedValue(new Error("Denied"));
  await ready();
  fireEvent.click(screen.getByRole("button", { name: "Instagram" }));
  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent(
      "Clipboard access was unavailable",
    ),
  );
  expect(screen.getByRole("status")).not.toHaveTextContent("Caption copied");
});
