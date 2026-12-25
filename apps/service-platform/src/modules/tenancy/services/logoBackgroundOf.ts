import type { ILogoBackground } from "../interfaces/ILogoBackground.ts";

/** Opacity from which a pixel counts as visible. */
const VISIBLE = 32;
/** Brightness from which a pixel is lost on a light background, and below which it is lost on a dark one. */
const LOST = { onLight: 225, onDark: 60 } as const;

/**
 * The background a logo can be seen on: the one on which fewer of its pixels
 * are lost, so a white logo gets a dark one. Light when both are alike.
 *
 * @param pixels - The pixels of the logo, four bytes each: red, green, blue and opacity.
 * @returns The background, or `undefined` when no pixel is visible.
 */
export function logoBackgroundOf(pixels: Uint8Array): ILogoBackground | undefined {
  let [visible, lostOnLight, lostOnDark] = [0, 0, 0];
  for (let index = 0; index < pixels.length; index += 4) {
    if ((pixels[index + 3] ?? 0) < VISIBLE) continue;
    const brightness = brightnessOf(pixels, index);
    visible += 1;
    if (brightness >= LOST.onLight) lostOnLight += 1;
    if (brightness < LOST.onDark) lostOnDark += 1;
  }
  if (visible === 0) return undefined;
  return lostOnLight > lostOnDark ? "dark" : "light";
}

/** The brightness of the pixel at `index`, from 0 to 255, as the eye weighs the colors. */
function brightnessOf(pixels: Uint8Array, index: number): number {
  const [red = 0, green = 0, blue = 0] = pixels.subarray(index, index + 3);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
