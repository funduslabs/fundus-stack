import { describe, expect, it } from "vitest";
import { filledShareOf } from "../../src/modules/components/services/filledShareOf.ts";

/** An image of `rows`, in which `#` is filled and everything else transparent. */
function pixelsOf(rows: readonly string[]): Uint8ClampedArray {
  const text = rows.join("");
  const pixels = new Uint8ClampedArray(text.length * 4);
  for (let i = 0; i < text.length; i += 1) pixels[i * 4 + 3] = text[i] === "#" ? 255 : 0;
  return pixels;
}

describe("filledShareOf", () => {
  it("is 1 for a filled image, and ignores a transparent margin", () => {
    expect(filledShareOf(pixelsOf(["##", "##"]), 2)).toBe(1);
    expect(filledShareOf(pixelsOf(["....", ".##.", ".##.", "...."]), 4)).toBe(1);
  });

  it("is the filled part of the outline", () => {
    expect(filledShareOf(pixelsOf(["#.", ".#"]), 2)).toBe(0.5);
  });

  it("is 0 without a filled pixel", () => {
    expect(filledShareOf(pixelsOf(["..", ".."]), 2)).toBe(0);
  });
});
