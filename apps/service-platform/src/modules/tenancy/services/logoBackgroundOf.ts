import type { ILogoBackground } from "../interfaces/ILogoBackground.ts";

/** Opacity from which a pixel counts as visible, and from which nothing shines through it. */
const OPACITY = { visible: 32, full: 250 } as const;
/** Share of the image without transparency from which it brings its own background, as a JPEG or the icon of an app. */
const OWN_BACKGROUND = 0.9;
/** Relative luminance of the two backgrounds of `Logo` in the UI package: `#ffffff` and `#18181b`. */
const LUMINANCE = { light: 1, dark: 0.0093 } as const;
/** Contrast ratio below which a color is hard to see on a background. */
const CONTRAST = 2;
/** By which share of the visible area dark has to be better than light. */
const MARGIN = 0.25;

/**
 * The background a logo can be seen on: the light one, unless clearly more of
 * its visible area is hard to see there than on the dark one, as with white
 * lettering. An image that brings its own background gets the light one.
 *
 * @param pixels - The pixels of the logo, four bytes each: red, green, blue and opacity.
 * @returns The background, or `undefined` when no pixel is visible.
 */
export function logoBackgroundOf(pixels: Uint8Array): ILogoBackground | undefined {
  let [visible, full, lostOnLight, lostOnDark] = [0, 0, 0, 0];
  for (let index = 0; index < pixels.length; index += 4) {
    const opacity = pixels[index + 3] ?? 0;
    if (opacity < OPACITY.visible) continue;
    if (opacity >= OPACITY.full) full += 1;
    const luminance = luminanceAt(pixels, index);
    visible += opacity;
    if (contrastOf(luminance, LUMINANCE.light) < CONTRAST) lostOnLight += opacity;
    if (contrastOf(luminance, LUMINANCE.dark) < CONTRAST) lostOnDark += opacity;
  }
  if (visible === 0) return undefined;
  if (full >= OWN_BACKGROUND * (pixels.length / 4)) return "light";
  return lostOnLight - lostOnDark > MARGIN * visible ? "dark" : "light";
}

/** The contrast ratio of two colors by their relative luminance, from 1 to 21 (WCAG 2). */
function contrastOf(one: number, other: number): number {
  return (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
}

/** The relative luminance of the pixel at `index`, from 0 to 1 (WCAG 2). */
function luminanceAt(pixels: Uint8Array, index: number): number {
  const [red = 0, green = 0, blue = 0] = pixels.subarray(index, index + 3);
  return 0.2126 * linearOf(red) + 0.7152 * linearOf(green) + 0.0722 * linearOf(blue);
}

/** The light of a color channel of sRGB, from 0 to 1. */
function linearOf(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}
