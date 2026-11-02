import { afterEach, expect, it, vi } from "vitest";
import { openPrintWindow, printPoster } from "../lib/print";
afterEach(() => vi.restoreAllMocks());

it("reports a blocked popup with a PDF fallback", () => {
  vi.spyOn(window, "open").mockReturnValue(null);
  expect(openPrintWindow).toThrow("download the PDF");
});
it.each([
  ["a4", "210mm", "297mm"],
  ["letter", "215.9mm", "279.4mm"],
] as const)(
  "prints only the poster at %s size after the image is ready",
  async (paper, width, height) => {
    const doc = document.implementation.createHTMLDocument();
    const popup = {
      document: doc,
      closed: false,
      focus: vi.fn(),
      print: vi.fn(),
    };
    const canvas = {
      toDataURL: vi.fn(() => "data:image/png;base64,abc"),
    } as unknown as HTMLCanvasElement;
    const pending = printPoster(canvas, paper, popup as unknown as Window);
    expect(popup.print).not.toHaveBeenCalled();
    const image = doc.querySelector("img")!;
    expect(image.src).toBe("data:image/png;base64,abc");
    expect(doc.querySelector("style")?.textContent).toContain(width);
    expect(doc.querySelector("style")?.textContent).toContain(height);
    expect(doc.querySelector("style")?.textContent).toContain(
      ".print-toolbar { display: none; }",
    );
    image.dispatchEvent(new Event("load"));
    await pending;
    expect(popup.print).toHaveBeenCalledTimes(1);
    doc.querySelector("button")!.click();
    expect(popup.print).toHaveBeenCalledTimes(2);
  },
);
it("handles a user-closed print window without rendering into it", async () => {
  await expect(
    printPoster({} as HTMLCanvasElement, "a4", { closed: true } as Window),
  ).rejects.toThrow("closed");
});
