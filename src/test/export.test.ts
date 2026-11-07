import { it, expect, vi } from "vitest";
import { fresh } from "../features/model";
import { renderPoster, exportPDF } from "../lib/export";
import { posterDesigns } from "../features/posterDesigns";
import { noticeHeading } from "../features/content";
import { posterWords } from "../features/posterCopy";
vi.mock("../lib/image", () => ({
  loadImage: vi.fn().mockResolvedValue({ width: 1200, height: 900 }),
  download: vi.fn(),
}));
vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,test"),
  },
}));
const pdfMocks = vi.hoisted(() => ({
  output: vi.fn(() => new Blob(["pdf"], { type: "application/pdf" })),
  addImage: vi.fn(),
}));
vi.mock("jspdf", () => ({
  jsPDF: class {
    internal = { pageSize: { getWidth: () => 210, getHeight: () => 297 } };
    addImage = pdfMocks.addImage;
    output = pdfMocks.output;
  },
}));
it("renders the required export dimensions including long-content and QR variants", async () => {
  const headerColors: string[] = [];
  const ctx = {
    fillStyle: "",
    scale: vi.fn(),
    fillRect: vi.fn(function (
      this: { fillStyle: string },
      _x: number,
      y: number,
      _w: number,
      h: number,
    ) {
      if (y === 0 && h === 140) headerColors.push(this.fillStyle);
    }),
    fillText: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    drawImage: vi.fn(),
    measureText: (s: string) => ({ width: s.length * 18 }),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );
  const s = fresh();
  s.pet = {
    ...s.pet,
    name: "Long ".repeat(12),
    area: "Neighborhood ".repeat(9),
    features: "Distinctive markings ".repeat(12),
    email: "owner@example.com",
  };
  for (const [kind, w, h] of [
    ["poster", 1600, 2263],
    ["square", 1080, 1080],
    ["story", 1080, 1920],
  ] as const) {
    const c = await renderPoster(
      s.pet,
      "local-photo",
      { ...s.settings, qr: true },
      kind,
    );
    expect([c.width, c.height]).toEqual([w, h]);
  }
  const letter = await renderPoster(s.pet, "local-photo", {
    ...s.settings,
    paper: "letter",
    rotation: 90,
  });
  expect(letter.height).toBe(2071);
  expect(ctx.drawImage).toHaveBeenCalled();
  for (const [notice, template, color] of [
    ["lost", "urgent", "#b83e2f"],
    ["found", "urgent", "#285c79"],
    ["reunited", "urgent", "#36715b"],
    ["lost", "clean", "#163f38"],
    ["found", "clean", "#163f38"],
    ["reunited", "clean", "#163f38"],
  ] as const) {
    for (const output of ["poster", "square", "story"] as const) {
      await renderPoster(
        { ...s.pet, notice },
        "local-photo",
        { ...s.settings, template },
        output,
      );
      expect(headerColors.at(-1)).toBe(color);
    }
  }
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
    "data:image/jpeg;base64,test",
  );
  for (const design of posterDesigns) {
    for (const notice of ["lost", "found", "reunited"] as const) {
      const pet = { ...s.pet, notice };
      for (const output of ["poster", "square", "story"] as const) {
        ctx.fillText.mockClear();
        const canvas = await renderPoster(
          pet,
          "local-photo",
          { ...s.settings, template: design.id, qr: true },
          output,
        );
        expect(canvas.width).toBe(output === "poster" ? 1600 : 1080);
        expect(canvas.height).toBe(
          output === "poster" ? 2263 : output === "square" ? 1080 : 1920,
        );
        expect(
          ctx.fillText.mock.calls.some(
            (call) => call[0] === noticeHeading(pet),
          ),
        ).toBe(true);
        expect(
          ctx.fillText.mock.calls.every(
            (call) => Number.isFinite(call[1]) && Number.isFinite(call[2]),
          ),
        ).toBe(true);
      }
    }
    const thumbnail = await renderPoster(
      s.pet,
      "local-photo",
      { ...s.settings, template: design.id, paper: "letter" },
      "poster",
      240,
    );
    expect([thumbnail.width, thumbnail.height]).toEqual([240, 311]);
  }
  for (const notice of ["lost", "found", "reunited"] as const) {
    for (const design of posterDesigns) {
      ctx.fillText.mockClear();
      const p = { ...s.pet, notice, name: "Charlie" };
      const canvas = await renderPoster(p, "local-photo", {
        ...s.settings,
        template: design.id,
        printStyle: "ink",
        qr: true,
      });
      expect(canvas.width).toBe(1600);
      expect(
        ctx.fillText.mock.calls.some(
          (call) => call[0] === posterWords(p).heading,
        ),
      ).toBe(true);
      expect(
        ctx.fillText.mock.calls.every(
          (call) => Number.isFinite(call[1]) && Number.isFinite(call[2]),
        ),
      ).toBe(true);
    }
  }
  ctx.fillRect.mockClear();
  await renderPoster(s.pet, "local-photo", {
    ...s.settings,
    template: "midnight",
    printStyle: "ink",
  });
  expect(
    ctx.fillRect.mock.calls.some(
      (call) => call[0] === 0 && call[1] === 0 && call[3] === 140,
    ),
  ).toBe(false);
  await renderPoster(
    s.pet,
    "local-photo",
    { ...s.settings, template: "midnight", printStyle: "ink" },
    "square",
  );
  expect(headerColors.at(-1)).toBe("#edbe6f");
  await exportPDF(letter, "letter");
  expect(pdfMocks.addImage).toHaveBeenCalled();
  expect(pdfMocks.output).toHaveBeenCalledWith("blob");
  vi.restoreAllMocks();
});
