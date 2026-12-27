/** Opacity from which a pixel counts as filled. */
const FILLED = 128;

/**
 * How much of its own outline an image fills: of the smallest rectangle
 * around all filled pixels, so a transparent margin does not count.
 *
 * @param pixels The pixels, four bytes each: red, green, blue and opacity.
 * @param width The width of the image in pixels.
 * @returns The share from 0 to 1; 0 for an image without a filled pixel.
 */
export function filledShareOf(pixels: Uint8ClampedArray, width: number): number {
  let [filled, left, right, top, bottom] = [0, width, -1, Infinity, -1];
  for (let index = 0; index < pixels.length / 4; index += 1) {
    if ((pixels[index * 4 + 3] ?? 0) < FILLED) continue;
    const [x, y] = [index % width, Math.floor(index / width)];
    filled += 1;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return filled === 0 ? 0 : filled / ((right - left + 1) * (bottom - top + 1));
}
