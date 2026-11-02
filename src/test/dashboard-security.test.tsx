import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import DownloadDashboard from "../screens/DownloadDashboard";
import { readMetrics, type AdminMetrics } from "../features/metrics";
vi.mock("../features/metrics", () => ({ readMetrics: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("keeps the dashboard locked when an earlier refresh finishes after locking", async () => {
  const data: AdminMetrics = {
    total: 1,
    mode: "local",
    formats: [],
    daily: [],
  };
  let complete!: (value: AdminMetrics) => void;
  vi.mocked(readMetrics)
    .mockResolvedValueOnce(data)
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          complete = resolve;
        }),
    );
  render(<DownloadDashboard />);
  fireEvent.change(screen.getByLabelText("Admin key"), {
    target: { value: "test-only-key-1234567890123456789012345" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Open dashboard" }));
  await screen.findByRole("button", { name: "Refresh" });
  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
  fireEvent.click(screen.getByRole("button", { name: "Lock dashboard" }));
  await act(async () => complete(data));
  expect(screen.getByLabelText("Admin key")).toHaveValue("");
  expect(
    screen.queryByRole("button", { name: "Lock dashboard" }),
  ).not.toBeInTheDocument();
}, 15000);
