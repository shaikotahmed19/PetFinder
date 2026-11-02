import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import DownloadDashboard from "../screens/DownloadDashboard";
import { readMetrics } from "../features/metrics";
vi.mock("../features/metrics", () => ({ readMetrics: vi.fn() }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("loads public statistics immediately and refreshes without authentication", async () => {
  vi.mocked(readMetrics).mockResolvedValue({
    total: 2,
    mode: "local",
    formats: [{ kind: "pdf", total: 2 }],
    daily: [],
  });
  render(<DownloadDashboard />);
  await screen.findByRole("button", { name: "Refresh" });
  expect(readMetrics).toHaveBeenCalledWith();
  expect(screen.queryByLabelText("Admin key")).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Lock dashboard" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
  expect(readMetrics).toHaveBeenCalledTimes(2);
});
it("shows an unavailable message and allows retry instead of inventing totals", async () => {
  vi.mocked(readMetrics).mockRejectedValue(new Error("Statistics unavailable"));
  render(<DownloadDashboard />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Statistics unavailable",
  );
  expect(screen.queryByText("All downloads")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
});
