import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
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
beforeEach(() => {
  share = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { share, canShare: vi.fn(() => true) });
  vi.spyOn(window, "open").mockImplementation(() => null);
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
  await screen.findByRole("button", { name: "Save image" }, { timeout: 4000 });
}
it.each(["WhatsApp", "X", "Email"])(
  "shares only text with %s and never downloads an image",
  async (target) => {
    await ready();
    fireEvent.click(screen.getByRole("button", { name: target }));
    expect(window.open).toHaveBeenCalledTimes(1);
    expect(share).not.toHaveBeenCalled();
    expect(download).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        "These buttons share text only. Images are not attached.",
      ),
    ).toBeInTheDocument();
  },
);
it("removes unsupported post-ready controls and manual posting instructions", async () => {
  await ready();
  expect(
    screen.queryByRole("button", { name: "Facebook" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Instagram" }),
  ).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Share content")).not.toBeInTheDocument();
  expect(screen.queryByText(/Finish your .* post/)).not.toBeInTheDocument();
});
it("passes a PNG and caption only to the explicit device share menu", async () => {
  await ready();
  fireEvent.click(screen.getByRole("button", { name: "Device share menu" }));
  expect(share.mock.calls[0][0].files[0].type).toBe("image/png");
  expect(share.mock.calls[0][0].text).toContain("Charlie");
  expect(download).not.toHaveBeenCalled();
});
it.each(["unsupported", "cancelled", "rejected", "throws"])(
  "does not download as a side effect when sharing is %s",
  async (mode) => {
    if (mode === "unsupported") navigator.canShare = vi.fn(() => false);
    if (mode === "cancelled")
      share.mockRejectedValue(new DOMException("Cancelled", "AbortError"));
    if (mode === "rejected") share.mockRejectedValue(new Error("Denied"));
    if (mode === "throws")
      navigator.canShare = vi.fn(() => {
        throw new Error("Unavailable");
      });
    await ready();
    fireEvent.click(screen.getByRole("button", { name: "Device share menu" }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(download).not.toHaveBeenCalled();
    expect(window.open).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeInTheDocument();
  },
);
it("downloads only when Save image is clicked", async () => {
  await ready();
  fireEvent.click(screen.getByRole("button", { name: "Save image" }));
  expect(download).toHaveBeenCalledTimes(1);
  expect(share).not.toHaveBeenCalled();
});
it("hides device sharing when the browser has no native file-share API", async () => {
  vi.stubGlobal("navigator", {});
  await ready();
  expect(
    screen.queryByRole("button", { name: "Device share menu" }),
  ).not.toBeInTheDocument();
  expect(screen.getByText(/Image sharing is unavailable/)).toBeInTheDocument();
  expect(download).not.toHaveBeenCalled();
});
it("does not share a stale image after the format changes", async () => {
  await ready();
  fireEvent.change(screen.getByLabelText("Image format"), {
    target: { value: "story" },
  });
  expect(
    screen.getByRole("button", { name: /Preparing image/ }),
  ).toBeDisabled();
  expect(share).not.toHaveBeenCalled();
  await screen.findByRole("button", { name: "Save image" });
  fireEvent.click(screen.getByRole("button", { name: "Device share menu" }));
  expect(share.mock.calls[0][0].files[0].name).toMatch(/story\.png$/);
});
