import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import CaptionBox from "../components/CaptionBox";
import { loadImage, processPhoto } from "../lib/image";
import worker from "../../server/worker";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("renders hostile caption text as text, never markup", () => {
  const payload = '<img src=x onerror="alert(1)"><script>alert(1)</script>';
  const { container } = render(<CaptionBox value={payload} />);
  expect(container.querySelector("img, script")).toBeNull();
  expect(container.querySelector("textarea")?.value).toBe(payload);
});
it("rejects remote, metadata and script image sources before creating an image", async () => {
  const create = vi.fn();
  vi.stubGlobal("Image", create);
  for (const url of [
    "https://attacker.example/a.png",
    "http://169.254.169.254/latest/meta-data/",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "data:image/svg+xml,<svg/>",
  ])
    await expect(loadImage(url)).rejects.toThrow("not allowed");
  expect(create).not.toHaveBeenCalled();
});
it("rejects a forged raster upload using its contents rather than its MIME label", async () => {
  const fake = {
    type: "image/png",
    size: 50,
    slice: () => ({
      arrayBuffer: async () =>
        new TextEncoder().encode("<svg onload=alert(1)>").buffer,
    }),
  } as unknown as File;
  await expect(processPhoto(fake)).rejects.toThrow("contents do not match");
  await expect(processPhoto({ ...fake, size: 0 } as File)).rejects.toThrow(
    "empty",
  );
  await expect(
    processPhoto({ ...fake, size: 13 * 1024 * 1024 } as File),
  ).rejects.toThrow("12 MB");
});
it("returns hardened responses and never proxies a user-provided URL", async () => {
  const outgoing = vi.fn();
  vi.stubGlobal("fetch", outgoing);
  const assets = vi.fn().mockResolvedValue(new Response("local asset"));
  const env = {
    ADMIN_TOKEN: "test-only-not-a-secret-key-1234567890",
    DB: { prepare: vi.fn() },
    ASSETS: { fetch: assets },
  };
  const denied = await worker.fetch(
    new Request("https://example.test/api/proxy?url=http://169.254.169.254"),
    env,
  );
  expect(denied.status).toBe(404);
  expect(outgoing).not.toHaveBeenCalled();
  expect(assets).not.toHaveBeenCalled();
  const page = await worker.fetch(new Request("https://example.test/"), env);
  expect(page.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(page.headers.get("Content-Security-Policy")).toContain(
    "frame-ancestors 'none'",
  );
});
