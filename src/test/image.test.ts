import { expect, it } from "vitest";
import { validateRestoredPhoto } from "../lib/image";
it("rejects spoofed backup JPEG data before image decoding", async () => {
  await expect(
    validateRestoredPhoto("data:image/jpeg;base64,aGVsbG8="),
  ).rejects.toThrow("not a valid JPEG");
  await expect(validateRestoredPhoto(null)).resolves.toBeUndefined();
});
